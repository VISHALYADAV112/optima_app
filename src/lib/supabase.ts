import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { AppState, Platform } from 'react-native';
import 'react-native-url-polyfill/auto';

import { createClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const supabaseKey = (
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
)?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

const CHUNK_SIZE = 1800;

function secureKey(key: string) {
  return key.replace(/[^A-Za-z0-9._-]/g, '_');
}

const nativeSecureStorage = {
  async getItem(key: string) {
    const safeKey = secureKey(key);
    const storedChunkCount = await SecureStore.getItemAsync(`${safeKey}__chunks`);

    if (!storedChunkCount) return SecureStore.getItemAsync(safeKey);

    const count = Number(storedChunkCount);
    if (!Number.isFinite(count) || count < 1) return null;

    const chunks = await Promise.all(
      Array.from({ length: count }, (_, index) => SecureStore.getItemAsync(`${safeKey}__${index}`)),
    );

    return chunks.every((chunk): chunk is string => chunk !== null) ? chunks.join('') : null;
  },
  async setItem(key: string, value: string) {
    const safeKey = secureKey(key);
    await nativeSecureStorage.removeItem(key);

    if (value.length <= CHUNK_SIZE) {
      await SecureStore.setItemAsync(safeKey, value);
      return;
    }

    const chunks = value.match(new RegExp(`.{1,${CHUNK_SIZE}}`, 'gs')) ?? [];
    await Promise.all(
      chunks.map((chunk, index) => SecureStore.setItemAsync(`${safeKey}__${index}`, chunk)),
    );
    await SecureStore.setItemAsync(`${safeKey}__chunks`, String(chunks.length));
  },
  async removeItem(key: string) {
    const safeKey = secureKey(key);
    const storedChunkCount = await SecureStore.getItemAsync(`${safeKey}__chunks`);
    const count = Number(storedChunkCount ?? 0);

    await Promise.all([
      SecureStore.deleteItemAsync(safeKey),
      SecureStore.deleteItemAsync(`${safeKey}__chunks`),
      ...Array.from({ length: Number.isFinite(count) ? count : 0 }, (_, index) =>
        SecureStore.deleteItemAsync(`${safeKey}__${index}`),
      ),
    ]);
  },
};

const webStorage = {
  getItem: (key: string) => (typeof window === 'undefined' ? null : AsyncStorage.getItem(key)),
  setItem: (key: string, value: string) =>
    typeof window === 'undefined' ? Promise.resolve() : AsyncStorage.setItem(key, value),
  removeItem: (key: string) =>
    typeof window === 'undefined' ? Promise.resolve() : AsyncStorage.removeItem(key),
};

export const supabase = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl!, supabaseKey!, {
      auth: {
        storage: Platform.OS === 'web' ? webStorage : nativeSecureStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

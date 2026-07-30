import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { OptimaThemeProvider } from '@/components/optima/theme-provider';
import { AuthProvider, useAuth } from '@/components/optima/auth-provider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <OptimaThemeProvider>
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      </OptimaThemeProvider>
    </SafeAreaProvider>
  );
}

function AppNavigator() {
  const { loading } = useAuth();

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;
  return <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />;
}

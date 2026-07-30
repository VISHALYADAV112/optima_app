import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import type { AppRole } from '@/types/database';

import { useAuth } from '../auth-provider';
import { useOptimaTheme } from '../theme-provider';
import { AppText, Button, Card, Icon, IconButton, Tag } from '../ui';

export function AuthScreen({
  onBack,
  onPreview,
}: {
  onBack: () => void;
  onPreview: (role: AppRole) => void;
}) {
  const { colors, mode, toggleMode } = useOptimaTheme();
  const { configured, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!email.trim() || !password || submitting) return;
    setSubmitting(true);
    setError(null);
    const signInError = await signIn(email, password);
    setError(signInError);
    setSubmitting(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Pressable accessibilityRole="button" onPress={onBack} style={styles.back} hitSlop={8}>
            <Icon name="chevronLeft" size={17} color={colors.primary} />
            <AppText variant="button" color={colors.primary}>
              Explore
            </AppText>
          </Pressable>
          <IconButton
            icon={mode === 'dark' ? 'sun' : 'moon'}
            label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
            onPress={toggleMode}
          />
        </View>

        <View style={styles.intro}>
          <View style={[styles.brandMark, { backgroundColor: colors.primary }]}>
            <Icon name="science" size={23} color={colors.primaryForeground} />
          </View>
          <Tag label="Secure account access" />
          <AppText variant="title">Your Optima portal</AppText>
          <AppText color={colors.textSecondary}>
            One sign-in for customers and salespeople. Your account role opens the correct
            workspace automatically.
          </AppText>
        </View>

        <Card style={styles.formCard}>
          <View style={styles.field}>
            <AppText variant="bodySmall" style={styles.label}>
              Work email
            </AppText>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@company.com"
              placeholderTextColor={colors.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              style={[
                styles.input,
                { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
              ]}
            />
          </View>
          <View style={styles.field}>
            <AppText variant="bodySmall" style={styles.label}>
              Password
            </AppText>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor={colors.textSecondary}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              onSubmitEditing={submit}
              style={[
                styles.input,
                { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
              ]}
            />
          </View>

          {error ? (
            <View style={[styles.error, { backgroundColor: colors.accentSoft }]}>
              <Icon name="info" size={16} color={colors.warning} />
              <AppText variant="caption" color={colors.text} style={styles.flex}>
                {error}
              </AppText>
            </View>
          ) : null}

          <Button
            label={submitting ? 'Signing in…' : 'Sign in securely'}
            icon={submitting ? undefined : 'person'}
            disabled={!email.trim() || !password || submitting || !configured}
            onPress={submit}
          />
          {submitting ? <ActivityIndicator color={colors.primary} /> : null}

          <View style={[styles.roleNote, { borderTopColor: colors.border }]}>
            <Icon name="shield" size={18} color={colors.primary} />
            <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
              Roles come from the protected Supabase profile, not from a switch on this screen.
            </AppText>
          </View>
        </Card>

        {!configured ? (
          <View style={styles.previewSection}>
            <View style={[styles.setupNote, { backgroundColor: colors.primarySoft }]}>
              <Icon name="info" size={18} color={colors.primary} />
              <View style={styles.flex}>
                <AppText variant="bodySmall" style={styles.label}>
                  Supabase setup is waiting for credentials
                </AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  Add the two EXPO_PUBLIC_SUPABASE values from .env.example. Preview mode remains
                  available so both role experiences can be reviewed now.
                </AppText>
              </View>
            </View>
            <View style={styles.previewGrid}>
              <RolePreview
                icon="person"
                title="Customer view"
                detail="Shipments, orders, invoices and documents"
                onPress={() => onPreview('customer')}
              />
              <RolePreview
                icon="dashboard"
                title="Salesperson view"
                detail="Pipeline, follow-ups, customers and fulfilment"
                onPress={() => onPreview('salesperson')}
              />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function RolePreview({
  icon,
  title,
  detail,
  onPress,
}: {
  icon: 'person' | 'dashboard';
  title: string;
  detail: string;
  onPress: () => void;
}) {
  const { colors } = useOptimaTheme();

  return (
    <Card onPress={onPress} accessibilityLabel={`Preview ${title}`} style={styles.previewCard}>
      <View style={[styles.roleIcon, { backgroundColor: colors.primarySoft }]}>
        <Icon name={icon} size={22} color={colors.primary} />
      </View>
      <AppText variant="bodySmall" style={styles.label}>
        {title}
      </AppText>
      <AppText variant="caption" color={colors.textSecondary}>
        {detail}
      </AppText>
      <View style={styles.previewAction}>
        <AppText variant="button" color={colors.primary}>
          Open preview
        </AppText>
        <Icon name="chevronRight" size={15} color={colors.primary} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.five,
    paddingBottom: Spacing.seven,
  },
  topBar: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  intro: {
    paddingTop: Spacing.five,
    gap: Spacing.three,
  },
  brandMark: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCard: {
    marginTop: Spacing.six,
    padding: Spacing.five,
    gap: Spacing.four,
  },
  field: {
    gap: 7,
  },
  label: {
    fontWeight: '700',
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  error: {
    borderRadius: Radius.md,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  roleNote: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.four,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  previewSection: {
    paddingTop: Spacing.seven,
    gap: Spacing.three,
  },
  setupNote: {
    borderRadius: Radius.lg,
    padding: Spacing.four,
    flexDirection: 'row',
    gap: Spacing.three,
  },
  previewGrid: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  previewCard: {
    flex: 1,
    minHeight: 190,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  roleIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  previewAction: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  flex: {
    flex: 1,
  },
});

import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import type { PropsWithChildren } from 'react';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  type TextProps,
  View,
  type ViewStyle,
} from 'react-native';

import { Fonts, Radius, Spacing } from '@/constants/theme';

import { useOptimaTheme } from './theme-provider';

const symbols = {
  home: ['house.fill', 'home'],
  products: ['shippingbox.fill', 'package_2'],
  tools: ['function', 'calculate'],
  learn: ['book.pages.fill', 'menu_book'],
  contact: ['bubble.left.and.text.bubble.right.fill', 'chat_bubble'],
  science: ['flask.fill', 'science'],
  search: ['magnifyingglass', 'search'],
  notifications: ['bell.fill', 'notifications'],
  moon: ['moon.fill', 'dark_mode'],
  sun: ['sun.max.fill', 'light_mode'],
  arrowRight: ['arrow.right', 'arrow_forward'],
  chevronRight: ['chevron.right', 'chevron_right'],
  chevronLeft: ['chevron.left', 'chevron_left'],
  calculator: ['function', 'calculate'],
  trend: ['chart.line.uptrend.xyaxis', 'trending_up'],
  document: ['doc.text.fill', 'description'],
  support: ['headphones', 'support_agent'],
  shield: ['checkmark.shield.fill', 'verified_user'],
  truck: ['truck.box.fill', 'local_shipping'],
  invoice: ['doc.text.fill', 'receipt_long'],
  lab: ['testtube.2', 'biotech'],
  order: ['shippingbox.fill', 'inventory_2'],
  download: ['arrow.down.to.line', 'download'],
  play: ['play.fill', 'play_arrow'],
  share: ['square.and.arrow.up', 'share'],
  close: ['xmark', 'close'],
  filter: ['line.3.horizontal.decrease', 'filter_list'],
  check: ['checkmark', 'check'],
  checkCircle: ['checkmark.circle.fill', 'check_circle'],
  info: ['info.circle.fill', 'info'],
  location: ['location.fill', 'location_on'],
  phone: ['phone.fill', 'call'],
  email: ['envelope.fill', 'mail'],
  person: ['person.crop.circle.fill', 'account_circle'],
  calendar: ['calendar', 'calendar_month'],
  clock: ['clock.fill', 'schedule'],
  bookmark: ['bookmark.fill', 'bookmark'],
  sparkle: ['sparkles', 'auto_awesome'],
  packageSearch: ['shippingbox.and.arrow.backward.fill', 'manage_search'],
  more: ['ellipsis', 'more_horiz'],
  dashboard: ['rectangle.3.group.fill', 'dashboard'],
  logout: ['rectangle.portrait.and.arrow.right', 'logout'],
} as const satisfies Record<string, readonly [SFSymbol, AndroidSymbol]>;

export type IconName = keyof typeof symbols;

export function Icon({
  name,
  size = 20,
  color,
  strokeWidth = 2,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  if (name === 'tools' || name === 'calculator') {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round">
        <Rect width="16" height="20" x="4" y="2" rx="2" />
        <Line x1="8" x2="16" y1="6" y2="6" />
        <Line x1="16" x2="16" y1="14" y2="18" />
        <Path d="M16 10h.01" />
        <Path d="M12 10h.01" />
        <Path d="M8 10h.01" />
        <Path d="M12 14h.01" />
        <Path d="M8 14h.01" />
        <Path d="M12 18h.01" />
        <Path d="M8 18h.01" />
      </Svg>
    );
  }

  const [ios, android] = symbols[name];

  return (
    <SymbolView
      name={{ ios, android, web: android }}
      size={size}
      tintColor={color}
      style={{ width: size, height: size }}
    />
  );
}

type TextVariant =
  | 'body'
  | 'bodySmall'
  | 'caption'
  | 'eyebrow'
  | 'title'
  | 'headline'
  | 'section'
  | 'metric'
  | 'button';

export function AppText({
  variant = 'body',
  color,
  style,
  ...props
}: TextProps & { variant?: TextVariant; color?: string }) {
  const { colors } = useOptimaTheme();

  return (
    <Text
      {...props}
      style={[{ color: color ?? colors.text }, textStyles[variant], style]}
      maxFontSizeMultiplier={1.35}
    />
  );
}

export function ScreenScroll({
  children,
  contentStyle,
  onScroll,
}: PropsWithChildren<{
  contentStyle?: ViewStyle;
  onScroll?: React.ComponentProps<typeof ScrollView>['onScroll'];
}>) {
  const { colors } = useOptimaTheme();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.screenContent, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      onScroll={onScroll}
      scrollEventThrottle={16}>
      {children}
    </ScrollView>
  );
}

export function SectionHeading({
  title,
  eyebrow,
  action,
  onAction,
}: {
  title: string;
  eyebrow?: string;
  action?: string;
  onAction?: () => void;
}) {
  const { colors } = useOptimaTheme();

  return (
    <View style={styles.sectionHeading}>
      <View style={styles.flex}>
        {eyebrow ? (
          <AppText variant="eyebrow" color={colors.primary}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="section">{title}</AppText>
      </View>
      {action ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8}>
          <AppText variant="button" color={colors.primary}>
            {action}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Card({
  children,
  onPress,
  style,
  accessibilityLabel,
}: PropsWithChildren<{
  onPress?: () => void;
  style?: ViewStyle | ViewStyle[];
  accessibilityLabel?: string;
}>) {
  const { colors } = useOptimaTheme();
  const cardStyle = [
    styles.card,
    { backgroundColor: colors.card, borderColor: colors.border },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed ? styles.pressed : null]}>
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

export function Button({
  label,
  onPress,
  icon,
  variant = 'primary',
  disabled,
  loading,
  style,
}: {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost' | 'accent';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle | ViewStyle[];
}) {
  const { colors } = useOptimaTheme();
  const palette = {
    primary: { background: colors.primary, foreground: colors.primaryForeground },
    secondary: { background: colors.backgroundElement, foreground: colors.text },
    ghost: { background: 'transparent', foreground: colors.primary },
    accent: { background: colors.accent, foreground: '#2A2418' },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.background, opacity: disabled ? 0.45 : pressed ? 0.84 : 1 },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={palette.foreground} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={17} color={palette.foreground} /> : null}
          <AppText variant="button" color={palette.foreground}>
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  selected,
  badge,
}: {
  icon: IconName;
  label: string;
  onPress?: () => void;
  selected?: boolean;
  badge?: boolean;
}) {
  const { colors } = useOptimaTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: selected ? colors.primarySoft : colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.72 : 1,
        },
      ]}>
      <Icon name={icon} size={19} color={selected ? colors.primary : colors.textSecondary} />
      {badge ? <View style={[styles.badgeDot, { backgroundColor: colors.accent }]} /> : null}
    </Pressable>
  );
}

export function Tag({
  label,
  tone = 'primary',
}: {
  label: string;
  tone?: 'primary' | 'accent' | 'success' | 'neutral';
}) {
  const { colors } = useOptimaTheme();
  const palette = {
    primary: { background: colors.primarySoft, foreground: colors.primary },
    accent: { background: colors.accentSoft, foreground: colors.warning },
    success: { background: colors.successSoft, foreground: colors.success },
    neutral: { background: colors.backgroundElement, foreground: colors.textSecondary },
  }[tone];

  return (
    <View style={[styles.tag, { backgroundColor: palette.background }]}>
      <AppText variant="eyebrow" color={palette.foreground}>
        {label}
      </AppText>
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useOptimaTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.card,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.78 : 1,
        },
      ]}>
      <AppText
        variant="bodySmall"
        color={selected ? colors.primaryForeground : colors.textSecondary}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: TextInputProps['keyboardType'];
  multiline?: boolean;
}) {
  const { colors } = useOptimaTheme();

  return (
    <View style={styles.field}>
      <AppText variant="bodySmall" style={styles.fieldLabel}>
        {label}
      </AppText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        keyboardType={keyboardType}
        multiline={multiline}
        style={[
          styles.input,
          multiline && styles.textarea,
          {
            color: colors.text,
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      />
    </View>
  );
}

export function Divider() {
  const { colors } = useOptimaTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />;
}

export function ProgressBar({
  value,
  color,
  trackColor,
}: {
  value: number;
  color?: string;
  trackColor?: string;
}) {
  const { colors } = useOptimaTheme();
  const safeValue = Math.max(0, Math.min(1, value));

  return (
    <View style={[styles.progressTrack, { backgroundColor: trackColor ?? colors.backgroundElement }]}>
      <View
        style={[
          styles.progressFill,
          { backgroundColor: color ?? colors.primary, width: `${safeValue * 100}%` },
        ]}
      />
    </View>
  );
}

export function HorizontalRail({ children }: PropsWithChildren) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.rail}>
      {children}
    </ScrollView>
  );
}

const textStyles = StyleSheet.create({
  body: {
    fontFamily: Fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    letterSpacing: 0,
  },
  bodySmall: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    letterSpacing: 0,
  },
  caption: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '500',
    letterSpacing: 0,
  },
  eyebrow: {
    fontFamily: Fonts.sans,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: Fonts.sans,
    fontSize: 29,
    lineHeight: 34,
    fontWeight: '600',
    letterSpacing: -0.8,
  },
  headline: {
    fontFamily: Fonts.sans,
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  section: {
    fontFamily: Fonts.sans,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  metric: {
    fontFamily: Fonts.mono,
    fontSize: 23,
    lineHeight: 27,
    fontWeight: '700',
    letterSpacing: 0,
  },
  button: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    letterSpacing: 0,
  },
});

const styles = StyleSheet.create({
  screenContent: {
    paddingBottom: 112,
  },
  sectionHeading: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  flex: {
    flex: 1,
    gap: 2,
  },
  card: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  button: {
    minHeight: 44,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.five,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  tag: {
    minHeight: 25,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    borderRadius: 13,
    paddingHorizontal: Spacing.three,
    paddingVertical: 5,
  },
  chip: {
    minHeight: 38,
    borderWidth: 1,
    borderRadius: 19,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  field: {
    gap: 7,
  },
  fieldLabel: {
    fontWeight: '700',
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    fontFamily: Fonts.sans,
    fontSize: 15,
    letterSpacing: 0,
  },
  textarea: {
    minHeight: 104,
    paddingTop: 13,
    textAlignVertical: 'top',
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  rail: {
    gap: Spacing.two,
    paddingRight: Spacing.five,
  },
});

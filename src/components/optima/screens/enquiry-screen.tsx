import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { products } from '@/constants/optima-data';
import { Radius, Spacing } from '@/constants/theme';
import { createEnquiry } from '@/lib/portal-data';

import type { OptimaNavigation } from '../navigation';
import {
  AppText,
  Button,
  Card,
  Chip,
  Divider,
  Field,
  Icon,
  ProgressBar,
} from '../ui';
import { useOptimaTheme } from '../theme-provider';
import { useAuth } from '../auth-provider';

const intents = [
  'Product pricing',
  'Technical advice',
  'Sample request',
  'Become a distributor',
  'Lab analysis',
  'Something else',
];

const birdTypes = ['Broiler', 'Layer', 'Breeder', 'Feed mill'];
const flockSizes = ['Under 5,000', '5,000–20,000', '20,000–100,000', 'Over 100,000'];

export function EnquiryScreen({
  nav,
  subject,
}: {
  nav: OptimaNavigation;
  subject?: string;
}) {
  const { colors } = useOptimaTheme();
  const { session, profile } = useAuth();
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<'editing' | 'sending' | 'sent'>('editing');
  const [intent, setIntent] = useState(subject ? 'Technical advice' : '');
  const [product, setProduct] = useState(
    products.find((item) => subject?.includes(item.name))?.name ?? '',
  );
  const [selectedBirdTypes, setSelectedBirdTypes] = useState<string[]>([]);
  const [flockSize, setFlockSize] = useState('');
  const [location, setLocation] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(subject ? `I would like help with ${subject}.` : '');
  const [callback, setCallback] = useState(true);
  const [reference, setReference] = useState('OLS-24817');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const canContinue =
    step === 0
      ? Boolean(intent)
      : step === 1
        ? Boolean(selectedBirdTypes.length && flockSize)
        : Boolean(name.trim() && phone.trim());

  if (status === 'sent') {
    return <SuccessState nav={nav} firstName={name.trim().split(' ')[0]} reference={reference} />;
  }

  const submit = async () => {
    if (!canContinue || status === 'sending') return;
    setStatus('sending');
    setSubmitError(null);

    try {
      const result = await createEnquiry({
        customerId: profile?.role === 'customer' ? session?.user.id : undefined,
        intent,
        productId: products.find((item) => item.name === product)?.id,
        birdTypes: selectedBirdTypes,
        flockSize,
        region: location,
        contactName: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        message: message.trim(),
        callbackRequested: callback,
      });
      setReference(`OLS-${result.id.slice(0, 8).toUpperCase()}`);
      setStatus('sent');
    } catch (reason) {
      setStatus('editing');
      setSubmitError(reason instanceof Error ? reason.message : 'Unable to submit the enquiry.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="title">Enquire</AppText>
          <AppText variant="bodySmall" color={colors.textSecondary}>
            Three short steps. A technical manager responds within one working day.
          </AppText>

          <View style={styles.progress}>
            {['What you need', 'Your operation', 'Contact'].map((label, index) => (
              <View key={label} style={styles.progressItem}>
                <ProgressBar value={index <= step ? 1 : 0} />
                <AppText
                  variant="eyebrow"
                  color={index <= step ? colors.primary : colors.textSecondary}
                  numberOfLines={1}>
                  {label}
                </AppText>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.form}>
          {step === 0 ? (
            <>
              <View style={styles.group}>
                <AppText variant="bodySmall" style={styles.bold}>
                  What can we help with?
                </AppText>
                <View style={styles.optionGrid}>
                  {intents.map((item) => (
                    <ChoiceCard
                      key={item}
                      label={item}
                      selected={intent === item}
                      onPress={() => setIntent(item)}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.group}>
                <AppText variant="bodySmall" style={styles.bold}>
                  Product of interest
                </AppText>
                <View style={styles.chipWrap}>
                  <Chip
                    label="Not sure yet"
                    selected={!product}
                    onPress={() => setProduct('')}
                  />
                  {products.map((item) => (
                    <Chip
                      key={item.id}
                      label={item.name}
                      selected={product === item.name}
                      onPress={() => setProduct(item.name)}
                    />
                  ))}
                </View>
              </View>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <View style={styles.group}>
                <AppText variant="bodySmall" style={styles.bold}>
                  What do you run?
                </AppText>
                <View style={styles.optionGrid}>
                  {birdTypes.map((item) => (
                    <ChoiceCard
                      key={item}
                      label={item}
                      selected={selectedBirdTypes.includes(item)}
                      onPress={() =>
                        setSelectedBirdTypes((current) =>
                          current.includes(item)
                            ? current.filter((birdType) => birdType !== item)
                            : [...current, item],
                        )
                      }
                    />
                  ))}
                </View>
              </View>

              <View style={styles.group}>
                <AppText variant="bodySmall" style={styles.bold}>
                  Birds per cycle
                </AppText>
                <View style={styles.radioList}>
                  {flockSizes.map((item) => (
                    <RadioRow
                      key={item}
                      label={item}
                      selected={flockSize === item}
                      onPress={() => setFlockSize(item)}
                    />
                  ))}
                </View>
              </View>

              <Field
                label="Location"
                value={location}
                onChangeText={setLocation}
                placeholder="City and state"
              />
            </>
          ) : null}

          {step === 2 ? (
            <>
              <Field
                label="Full name"
                value={name}
                onChangeText={setName}
                placeholder="Your name"
              />
              <Field
                label="Phone"
                value={phone}
                onChangeText={setPhone}
                placeholder="+91 00000 00000"
                keyboardType="phone-pad"
              />
              <Field
                label="Email (optional)"
                value={email}
                onChangeText={setEmail}
                placeholder="you@company.com"
                keyboardType="email-address"
              />
              <Field
                label="Anything we should know? (optional)"
                value={message}
                onChangeText={setMessage}
                placeholder="Current ration, flock performance or the problem you are seeing"
                multiline
              />

              <Pressable
                accessibilityRole="switch"
                accessibilityState={{ checked: callback }}
                onPress={() => setCallback((current) => !current)}
                style={[
                  styles.switchRow,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}>
                <View style={styles.flex}>
                  <AppText variant="bodySmall" style={styles.bold}>
                    Request a callback
                  </AppText>
                  <AppText variant="caption" color={colors.textSecondary}>
                    The regional manager will phone before emailing
                  </AppText>
                </View>
                <View
                  style={[
                    styles.switchTrack,
                    { backgroundColor: callback ? colors.primary : colors.border },
                  ]}>
                  <View
                    style={[
                      styles.switchThumb,
                      {
                        backgroundColor: colors.card,
                        transform: [{ translateX: callback ? 21 : 2 }],
                      },
                    ]}
                  />
                </View>
              </Pressable>
            </>
          ) : null}

          <View style={styles.navigation}>
            {step > 0 ? (
              <Button
                label="Back"
                icon="chevronLeft"
                variant="secondary"
                onPress={() => setStep((current) => current - 1)}
                style={styles.backButton}
              />
            ) : null}
            {step < 2 ? (
              <Button
                label="Continue"
                icon="arrowRight"
                disabled={!canContinue}
                onPress={() => setStep((current) => current + 1)}
                style={styles.flex}
              />
            ) : (
              <Button
                label="Submit enquiry"
                icon="check"
                loading={status === 'sending'}
                disabled={!canContinue}
                onPress={submit}
                style={styles.flex}
              />
            )}
          </View>

          {submitError ? (
            <View style={[styles.submitError, { backgroundColor: colors.accentSoft }]}>
              <Icon name="info" size={17} color={colors.warning} />
              <AppText variant="caption" style={styles.flex}>
                {submitError}
              </AppText>
            </View>
          ) : null}

          <Card>
            <ContactRow
              icon="phone"
              label="Technical helpline"
              value="+91 20 4890 1200"
            />
            <Divider />
            <ContactRow
              icon="email"
              label="Email"
              value="technical@optimalifescience.com"
            />
            <Divider />
            <ContactRow
              icon="location"
              label="Head office"
              value="Hinjawadi Phase II, Pune"
            />
          </Card>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ChoiceCard({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useOptimaTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        {
          backgroundColor: selected ? colors.primarySoft : colors.card,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}>
      <View
        style={[
          styles.choiceMark,
          {
            backgroundColor: selected ? colors.primary : 'transparent',
            borderColor: selected ? colors.primary : colors.border,
          },
        ]}>
        {selected ? <Icon name="check" size={11} color={colors.primaryForeground} /> : null}
      </View>
      <AppText
        variant="bodySmall"
        color={selected ? colors.primary : colors.text}
        style={styles.flex}>
        {label}
      </AppText>
    </Pressable>
  );
}

function RadioRow({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useOptimaTheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[
        styles.radio,
        {
          backgroundColor: selected ? colors.primarySoft : colors.card,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}>
      <View
        style={[
          styles.radioOuter,
          { borderColor: selected ? colors.primary : colors.border },
        ]}>
        {selected ? <View style={[styles.radioInner, { backgroundColor: colors.primary }]} /> : null}
      </View>
      <AppText variant="bodySmall">{label}</AppText>
    </Pressable>
  );
}

function ContactRow({
  icon,
  label,
  value,
}: {
  icon: 'phone' | 'email' | 'location';
  label: string;
  value: string;
}) {
  const { colors } = useOptimaTheme();

  return (
    <View style={styles.contactRow}>
      <View style={[styles.contactIcon, { backgroundColor: colors.primarySoft }]}>
        <Icon name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.flex}>
        <AppText variant="eyebrow" color={colors.textSecondary}>
          {label}
        </AppText>
        <AppText variant="bodySmall" style={styles.bold}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

function SuccessState({
  nav,
  firstName,
  reference,
}: {
  nav: OptimaNavigation;
  firstName?: string;
  reference: string;
}) {
  const { colors } = useOptimaTheme();

  return (
    <View style={[styles.success, { backgroundColor: colors.background }]}>
      <View style={[styles.successIcon, { backgroundColor: colors.successSoft }]}>
        <Icon name="checkCircle" size={38} color={colors.success} />
      </View>
      <AppText variant="headline" style={styles.center}>
        Enquiry received{firstName ? `, ${firstName}` : ''}
      </AppText>
      <AppText color={colors.textSecondary} style={styles.center}>
        Reference {reference}. A technical manager for your region will be in touch within one
        working day.
      </AppText>
      <View style={styles.successActions}>
        <Button label="Try the ROI calculator" onPress={() => nav.go('tools')} />
        <Button label="Back to home" variant="ghost" onPress={() => nav.go('home')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 112,
  },
  header: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.two,
    gap: Spacing.three,
  },
  progress: {
    paddingTop: Spacing.three,
    flexDirection: 'row',
    gap: Spacing.two,
  },
  progressItem: {
    flex: 1,
    gap: 7,
  },
  form: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.six,
    gap: Spacing.five,
  },
  group: {
    gap: Spacing.three,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  choice: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 62,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  choiceMark: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  radioList: {
    gap: Spacing.two,
  },
  radio: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  radioOuter: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  switchRow: {
    minHeight: 72,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  switchTrack: {
    width: 48,
    height: 28,
    borderRadius: 14,
    paddingVertical: 2,
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  navigation: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  submitError: {
    borderRadius: Radius.md,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  backButton: {
    minWidth: 112,
  },
  contactRow: {
    minHeight: 68,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  success: {
    flex: 1,
    minHeight: 620,
    paddingHorizontal: Spacing.seven,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successActions: {
    alignSelf: 'stretch',
    paddingTop: Spacing.three,
    gap: Spacing.two,
  },
  center: {
    textAlign: 'center',
  },
  flex: {
    flex: 1,
  },
  bold: {
    fontWeight: '700',
  },
});

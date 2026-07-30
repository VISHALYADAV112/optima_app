import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { products } from '@/constants/optima-data';
import { Radius, Spacing } from '@/constants/theme';

import type { OptimaNavigation } from '../navigation';
import {
  AppText,
  Button,
  Card,
  Chip,
  Divider,
  Field,
  HorizontalRail,
  Icon,
  ProgressBar,
} from '../ui';
import { useOptimaTheme } from '../theme-provider';

type Tool = 'dosage' | 'roi';

const feedProducts = products.filter((product) => product.gramsPerTonne > 0);

export function ToolsScreen({ nav }: { nav: OptimaNavigation }) {
  const { colors } = useOptimaTheme();
  const [tool, setTool] = useState<Tool>('dosage');

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <AppText variant="title">Tools</AppText>
        <AppText variant="bodySmall" color={colors.textSecondary}>
          Size the inclusion rate and check the return before committing a batch.
        </AppText>

        <View
          accessibilityRole="tablist"
          style={[
            styles.segmented,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <ToolTab
            label="Dosage"
            icon="calculator"
            active={tool === 'dosage'}
            onPress={() => setTool('dosage')}
          />
          <ToolTab
            label="ROI"
            icon="trend"
            active={tool === 'roi'}
            onPress={() => setTool('roi')}
          />
        </View>
      </View>

      {tool === 'dosage' ? <DosageCalculator nav={nav} /> : <RoiCalculator nav={nav} />}
    </ScrollView>
  );
}

function ToolTab({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: 'calculator' | 'trend';
  active: boolean;
  onPress: () => void;
}) {
  const { colors } = useOptimaTheme();

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.toolTab,
        active && {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderWidth: 1,
        },
      ]}>
      <Icon name={icon} size={17} color={active ? colors.primary : colors.textSecondary} />
      <AppText
        variant="button"
        color={active ? colors.text : colors.textSecondary}>
        {label} calculator
      </AppText>
    </Pressable>
  );
}

function DosageCalculator({ nav }: { nav: OptimaNavigation }) {
  const { colors } = useOptimaTheme();
  const [productId, setProductId] = useState(feedProducts[0].id);
  const [species, setSpecies] = useState('Broiler');
  const [feedTonnes, setFeedTonnes] = useState('10');
  const [batches, setBatches] = useState('1');
  const product = feedProducts.find((item) => item.id === productId) ?? feedProducts[0];

  const result = useMemo(() => {
    const tonnes = Math.max(0, Number(feedTonnes) || 0);
    const batchCount = Math.max(1, Number(batches) || 1);
    const totalGrams = tonnes * product.gramsPerTonne * batchCount;

    return {
      totalKg: totalGrams / 1000,
      perBatchKg: totalGrams / 1000 / batchCount,
      bags: totalGrams / 1000 / 25,
    };
  }, [batches, feedTonnes, product]);

  return (
    <View style={styles.calculator}>
      <View style={styles.group}>
        <AppText variant="bodySmall" style={styles.bold}>
          Product
        </AppText>
        <HorizontalRail>
          {feedProducts.map((item) => (
            <Chip
              key={item.id}
              label={item.name}
              selected={productId === item.id}
              onPress={() => setProductId(item.id)}
            />
          ))}
        </HorizontalRail>
      </View>

      <View style={styles.group}>
        <AppText variant="bodySmall" style={styles.bold}>
          Bird type
        </AppText>
        <View style={styles.chipWrap}>
          {['Broiler', 'Layer', 'Breeder'].map((item) => (
            <Chip
              key={item}
              label={item}
              selected={species === item}
              onPress={() => setSpecies(item)}
            />
          ))}
        </View>
      </View>

      <Card style={styles.inputCard}>
        <Field
          label="Feed per batch (tonnes)"
          value={feedTonnes}
          onChangeText={setFeedTonnes}
          keyboardType="decimal-pad"
        />
        <Field
          label="Number of batches"
          value={batches}
          onChangeText={setBatches}
          keyboardType="number-pad"
        />
      </Card>

      <View
        style={[
          styles.resultBand,
          { backgroundColor: colors.primarySoft, borderColor: colors.primary },
        ]}>
        <AppText variant="eyebrow" color={colors.primary}>
          Product required
        </AppText>
        <AppText variant="metric" color={colors.primary} style={styles.largeMetric}>
          {result.totalKg.toLocaleString(undefined, { maximumFractionDigits: 2 })} kg
        </AppText>
        <AppText variant="bodySmall" color={colors.textSecondary}>
          {product.gramsPerTonne} g per tonne for {species.toLowerCase()} feed
        </AppText>
      </View>

      <Card>
        <ResultLine
          label="Per batch"
          value={`${result.perBatchKg.toLocaleString(undefined, { maximumFractionDigits: 2 })} kg`}
        />
        <Divider />
        <ResultLine
          label="Equivalent 25 kg bags"
          value={result.bags.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        />
        <Divider />
        <ResultLine label="Programme" value={product.dosage[0]?.duration ?? 'Per formulation'} />
      </Card>

      <InfoNote>
        This is a planning estimate based on the standard inclusion rate. Challenge level and
        formulation may require a different dose.
      </InfoNote>

      <Button
        label="Validate this dose with an expert"
        onPress={() => nav.startEnquiry(`${product.name} dosage`)}
      />
    </View>
  );
}

function RoiCalculator({ nav }: { nav: OptimaNavigation }) {
  const { colors } = useOptimaTheme();
  const [productId, setProductId] = useState(feedProducts[0].id);
  const [birds, setBirds] = useState('10000');
  const [targetWeight, setTargetWeight] = useState('2.3');
  const [fcr, setFcr] = useState('1.65');
  const [feedPrice, setFeedPrice] = useState('34');
  const product = feedProducts.find((item) => item.id === productId) ?? feedProducts[0];

  const result = useMemo(() => {
    const birdCount = Math.max(0, Number(birds) || 0);
    const weight = Math.max(0, Number(targetWeight) || 0);
    const baseFcr = Math.max(0, Number(fcr) || 0);
    const price = Math.max(0, Number(feedPrice) || 0);
    const newFcr = baseFcr * (1 - product.fcrGain);
    const feedSavedKg = birdCount * weight * Math.max(0, baseFcr - newFcr);
    const feedSaving = feedSavedKg * price;
    const totalFeedTonnes = (birdCount * weight * newFcr) / 1000;
    const productKg = (totalFeedTonnes * product.gramsPerTonne) / 1000;
    const productCost = productKg * product.pricePerKg;
    const net = feedSaving - productCost;

    return {
      baseFcr,
      newFcr,
      feedSavedKg,
      feedSaving,
      productKg,
      productCost,
      net,
      ratio: productCost > 0 ? feedSaving / productCost : 0,
      perBird: birdCount > 0 ? net / birdCount : 0,
    };
  }, [birds, fcr, feedPrice, product, targetWeight]);

  return (
    <View style={styles.calculator}>
      <View style={styles.group}>
        <AppText variant="bodySmall" style={styles.bold}>
          Product
        </AppText>
        <HorizontalRail>
          {feedProducts.map((item) => (
            <Chip
              key={item.id}
              label={item.name}
              selected={productId === item.id}
              onPress={() => setProductId(item.id)}
            />
          ))}
        </HorizontalRail>
      </View>

      <Card style={styles.inputGrid}>
        <View style={styles.halfField}>
          <Field
            label="Birds placed"
            value={birds}
            onChangeText={setBirds}
            keyboardType="number-pad"
          />
        </View>
        <View style={styles.halfField}>
          <Field
            label="Target weight (kg)"
            value={targetWeight}
            onChangeText={setTargetWeight}
            keyboardType="decimal-pad"
          />
        </View>
        <View style={styles.halfField}>
          <Field
            label="Current FCR"
            value={fcr}
            onChangeText={setFcr}
            keyboardType="decimal-pad"
          />
        </View>
        <View style={styles.halfField}>
          <Field
            label="Feed cost (₹/kg)"
            value={feedPrice}
            onChangeText={setFeedPrice}
            keyboardType="decimal-pad"
          />
        </View>
      </Card>

      <Card style={styles.comparison}>
        <AppText variant="bodySmall" style={styles.bold}>
          Projected feed conversion
        </AppText>
        <FcrBar label="Current" value={result.baseFcr} max={result.baseFcr} />
        <FcrBar
          label={`With ${product.name}`}
          value={result.newFcr}
          max={result.baseFcr}
          primary
        />
        <AppText variant="caption" color={colors.textSecondary}>
          Based on a {(product.fcrGain * 100).toFixed(1)}% indicative FCR improvement.
        </AppText>
      </Card>

      <View
        style={[
          styles.resultBand,
          {
            backgroundColor: result.net >= 0 ? colors.successSoft : colors.backgroundElement,
            borderColor: result.net >= 0 ? colors.success : colors.danger,
          },
        ]}>
        <AppText variant="eyebrow" color={result.net >= 0 ? colors.success : colors.danger}>
          Net return this cycle
        </AppText>
        <AppText
          variant="metric"
          color={result.net >= 0 ? colors.success : colors.danger}
          style={styles.largeMetric}>
          ₹{Math.round(result.net).toLocaleString('en-IN')}
        </AppText>
        <AppText variant="bodySmall" color={colors.textSecondary}>
          ₹{result.perBird.toFixed(2)} per bird · {result.ratio.toFixed(1)}× return on additive
          spend
        </AppText>
      </View>

      <Card>
        <ResultLine
          label="Feed saved"
          value={`${Math.round(result.feedSavedKg).toLocaleString('en-IN')} kg`}
        />
        <Divider />
        <ResultLine
          label="Value of feed saved"
          value={`₹${Math.round(result.feedSaving).toLocaleString('en-IN')}`}
          success
        />
        <Divider />
        <ResultLine
          label={`${product.name} required`}
          value={`${result.productKg.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg`}
        />
        <Divider />
        <ResultLine
          label="Additive cost"
          value={`₹${Math.round(result.productCost).toLocaleString('en-IN')}`}
        />
      </Card>

      <InfoNote>
        A projection, not a guarantee. Actual response depends on genetics, house climate, health
        status and baseline ration quality.
      </InfoNote>

      <Button
        label="Have this validated by a nutritionist"
        onPress={() => nav.startEnquiry(`${product.name} ROI`)}
      />
    </View>
  );
}

function ResultLine({
  label,
  value,
  success,
}: {
  label: string;
  value: string;
  success?: boolean;
}) {
  const { colors } = useOptimaTheme();

  return (
    <View style={styles.resultLine}>
      <AppText variant="bodySmall" color={colors.textSecondary} style={styles.flex}>
        {label}
      </AppText>
      <AppText
        variant="bodySmall"
        color={success ? colors.success : colors.text}
        style={[styles.bold, styles.rightText]}>
        {value}
      </AppText>
    </View>
  );
}

function FcrBar({
  label,
  value,
  max,
  primary,
}: {
  label: string;
  value: number;
  max: number;
  primary?: boolean;
}) {
  const { colors } = useOptimaTheme();

  return (
    <View style={styles.barGroup}>
      <View style={styles.barLabel}>
        <AppText variant="caption" color={colors.textSecondary}>
          {label}
        </AppText>
        <AppText variant="bodySmall" style={styles.bold}>
          {value.toFixed(3)}
        </AppText>
      </View>
      <ProgressBar
        value={max > 0 ? value / max : 0}
        color={primary ? colors.primary : colors.textSecondary}
      />
    </View>
  );
}

function InfoNote({ children }: { children: string }) {
  const { colors } = useOptimaTheme();

  return (
    <View style={[styles.note, { backgroundColor: colors.backgroundElement }]}>
      <Icon name="info" size={17} color={colors.textSecondary} />
      <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
        {children}
      </AppText>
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
  segmented: {
    minHeight: 50,
    marginTop: Spacing.two,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: 4,
    flexDirection: 'row',
  },
  toolTab: {
    flex: 1,
    minHeight: 40,
    borderRadius: Radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  calculator: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.five,
    gap: Spacing.five,
  },
  group: {
    gap: Spacing.three,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  inputCard: {
    padding: Spacing.four,
    gap: Spacing.four,
  },
  inputGrid: {
    padding: Spacing.four,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  halfField: {
    flexBasis: '47%',
    flexGrow: 1,
  },
  resultBand: {
    minHeight: 145,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.five,
    justifyContent: 'center',
    gap: Spacing.two,
  },
  largeMetric: {
    fontSize: 34,
    lineHeight: 39,
  },
  resultLine: {
    minHeight: 52,
    paddingHorizontal: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  comparison: {
    padding: Spacing.four,
    gap: Spacing.four,
  },
  barGroup: {
    gap: 7,
  },
  barLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  note: {
    borderRadius: Radius.md,
    padding: Spacing.four,
    flexDirection: 'row',
    gap: Spacing.three,
  },
  bold: {
    fontWeight: '700',
  },
  flex: {
    flex: 1,
  },
  rightText: {
    textAlign: 'right',
  },
});

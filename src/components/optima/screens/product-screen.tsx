import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';

import { products, type Product } from '@/constants/optima-data';
import { Radius, Spacing } from '@/constants/theme';

import type { OptimaNavigation } from '../navigation';
import {
  AppText,
  Button,
  Card,
  Divider,
  Icon,
  IconButton,
  SectionHeading,
  Tag,
} from '../ui';
import { useOptimaTheme } from '../theme-provider';

export function ProductScreen({
  product,
  nav,
}: {
  product: Product;
  nav: OptimaNavigation;
}) {
  const { colors } = useOptimaTheme();
  const related = products.filter((item) => item.id !== product.id).slice(0, 3);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <View style={[styles.heroImage, { backgroundColor: colors.backgroundElement }]}>
          <Image source={product.image} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient
            colors={[`${colors.background}4D`, `${colors.background}B3`, colors.background]}
            locations={[0, 0.67, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroBar}>
            <IconButton icon="chevronLeft" label="Back" onPress={nav.back} />
            <IconButton
              icon="share"
              label="Share product"
              onPress={() =>
                Share.share({
                  title: product.name,
                  message: `${product.name}: ${product.tagline}`,
                })
              }
            />
          </View>
        </View>
        <View style={styles.heroCopy}>
          <View style={styles.tagRow}>
            <Tag label={product.category} />
            <AppText variant="caption" color={colors.textSecondary}>
              {product.form}
            </AppText>
          </View>
          <AppText variant="title">{product.name}</AppText>
          <AppText color={colors.textSecondary} style={styles.heroTagline}>
            {product.tagline}
          </AppText>
        </View>
      </View>

      <View style={styles.section}>
        <View
          style={[
            styles.claim,
            { backgroundColor: colors.primarySoft, borderColor: colors.primary },
          ]}>
          <AppText variant="section" color={colors.primary}>
            {product.headline}
          </AppText>
          <AppText color={colors.textSecondary}>{product.description}</AppText>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Evidence" title="Scientific highlights" />
        <View style={styles.metricGrid}>
          {product.science.map((item) => (
            <Card key={item.label} style={styles.metricCard}>
              <AppText variant="metric" color={colors.primary}>
                {item.metric}
              </AppText>
              <AppText variant="bodySmall" style={styles.bold}>
                {item.label}
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                {item.note}
              </AppText>
            </Card>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="What it does" title="Benefits in the barn" />
        <View style={styles.list}>
          {product.benefits.map((benefit, index) => (
            <View
              key={benefit.title}
              style={[
                styles.benefitRow,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}>
              <View style={[styles.number, { backgroundColor: colors.primarySoft }]}>
                <AppText variant="caption" color={colors.primary} style={styles.bold}>
                  {String(index + 1).padStart(2, '0')}
                </AppText>
              </View>
              <View style={styles.flex}>
                <AppText variant="bodySmall" style={styles.bold}>
                  {benefit.title}
                </AppText>
                <AppText variant="bodySmall" color={colors.textSecondary}>
                  {benefit.detail}
                </AppText>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="How much" title="Recommended dosage" />
        <Card>
          <View style={[styles.tableHeader, { backgroundColor: colors.backgroundElement }]}>
            <AppText variant="eyebrow" color={colors.textSecondary}>
              Species and inclusion
            </AppText>
            <AppText variant="eyebrow" color={colors.textSecondary}>
              Period
            </AppText>
          </View>
          {product.dosage.map((dose, index) => (
            <View key={dose.species}>
              {index > 0 ? <Divider /> : null}
              <View style={styles.doseRow}>
                <View style={styles.flex}>
                  <AppText variant="bodySmall" style={styles.bold}>
                    {dose.species}
                  </AppText>
                  <AppText variant="caption" color={colors.primary}>
                    {dose.rate}
                  </AppText>
                </View>
                <AppText
                  variant="caption"
                  color={colors.textSecondary}
                  style={styles.rightText}>
                  {dose.duration}
                </AppText>
              </View>
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="At the mill" title="Usage guide" />
        <View
          style={[styles.usage, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {product.usage.map((item) => (
            <View key={item} style={styles.usageRow}>
              <View style={[styles.bullet, { backgroundColor: colors.primary }]} />
              <AppText variant="bodySmall" color={colors.textSecondary} style={styles.flex}>
                {item}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Resources" title="Videos and brochures" />
        <View style={styles.list}>
          {product.docs.map((document) => (
            <Card
              key={document.title}
              onPress={() =>
                Alert.alert(
                  document.title,
                  'This prototype is ready to connect to the Supabase document URL.',
                )
              }
              accessibilityLabel={`Open ${document.title}`}
              style={styles.documentRow}>
              <View
                style={[
                  styles.documentIcon,
                  {
                    backgroundColor:
                      document.kind === 'Video' ? colors.accentSoft : colors.primarySoft,
                  },
                ]}>
                <Icon
                  name={document.kind === 'Video' ? 'play' : 'document'}
                  size={18}
                  color={document.kind === 'Video' ? colors.warning : colors.primary}
                />
              </View>
              <View style={styles.flex}>
                <AppText variant="bodySmall" style={styles.bold}>
                  {document.title}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  {document.kind} · {document.meta}
                </AppText>
              </View>
              <Icon name="download" size={17} color={colors.textSecondary} />
            </Card>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="In the field" title="Customer success story" />
        <View style={[styles.story, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Icon name="contact" size={20} color={colors.accent} />
          <AppText variant="bodySmall">“{product.story.quote}”</AppText>
          <View style={[styles.storyFooter, { borderTopColor: colors.border }]}>
            <View style={styles.flex}>
              <AppText variant="bodySmall" style={styles.bold}>
                {product.story.farm}
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                {product.story.location}
              </AppText>
            </View>
            <View style={styles.storyMetric}>
              <AppText variant="metric" color={colors.success}>
                {product.story.metric}
              </AppText>
              <AppText variant="eyebrow" color={colors.textSecondary}>
                {product.story.metricLabel}
              </AppText>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Questions" title="Frequently asked" />
        <Card>
          {product.faqs.map((faq, index) => (
            <View key={faq.question}>
              {index > 0 ? <Divider /> : null}
              <FaqRow question={faq.question} answer={faq.answer} initialOpen={index === 0} />
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Pairs well with" title="Related products" />
        <View style={styles.list}>
          {related.map((item) => (
            <Card
              key={item.id}
              onPress={() => nav.openProduct(item.id)}
              accessibilityLabel={`Open ${item.name}`}
              style={styles.relatedRow}>
              <Image source={item.image} style={styles.relatedImage} contentFit="cover" />
              <View style={styles.flex}>
                <AppText variant="bodySmall" style={styles.bold}>
                  {item.name}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
                  {item.tagline}
                </AppText>
              </View>
              <Icon name="chevronRight" size={16} color={colors.textSecondary} />
            </Card>
          ))}
        </View>
      </View>

      <View style={[styles.cta, { backgroundColor: colors.primary }]}>
        <Icon name="sparkle" size={22} color={colors.primaryForeground} />
        <AppText variant="section" color={colors.primaryForeground}>
          Get a dosing plan for {product.name}
        </AppText>
        <AppText color="rgba(255,255,255,0.82)">
          Share your flock size and current ration. The technical team will return a specific
          inclusion rate.
        </AppText>
        <Button
          label="Contact a product expert"
          variant="secondary"
          onPress={() => nav.startEnquiry(product.name)}
        />
      </View>
    </ScrollView>
  );
}

function FaqRow({
  question,
  answer,
  initialOpen,
}: {
  question: string;
  answer: string;
  initialOpen?: boolean;
}) {
  const { colors } = useOptimaTheme();
  const [open, setOpen] = useState(Boolean(initialOpen));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={() => setOpen((current) => !current)}
      style={styles.faq}>
      <View style={styles.faqQuestion}>
        <AppText variant="bodySmall" style={[styles.bold, styles.flex]}>
          {question}
        </AppText>
        <View style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}>
          <Icon name="chevronRight" size={16} color={colors.textSecondary} />
        </View>
      </View>
      {open ? (
        <AppText variant="bodySmall" color={colors.textSecondary}>
          {answer}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 112,
  },
  hero: {
    paddingBottom: Spacing.one,
  },
  heroImage: {
    height: 300,
  },
  heroBar: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.two,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroCopy: {
    marginTop: -48,
    paddingHorizontal: Spacing.five,
    gap: Spacing.three,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  heroTagline: {
    maxWidth: 440,
    fontWeight: '500',
  },
  section: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.seven,
    gap: Spacing.three,
  },
  claim: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  metricCard: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 136,
    padding: Spacing.four,
    gap: 5,
  },
  list: {
    gap: Spacing.three,
  },
  benefitRow: {
    minHeight: 92,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    flexDirection: 'row',
    gap: Spacing.three,
  },
  number: {
    width: 30,
    height: 30,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  bold: {
    fontWeight: '700',
  },
  tableHeader: {
    minHeight: 42,
    paddingHorizontal: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  doseRow: {
    minHeight: 66,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  rightText: {
    maxWidth: 110,
    textAlign: 'right',
  },
  usage: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  usageRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  bullet: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginTop: 6,
  },
  documentRow: {
    minHeight: 76,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  documentIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  story: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  storyFooter: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  storyMetric: {
    alignItems: 'flex-end',
  },
  faq: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  faqQuestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  relatedRow: {
    minHeight: 72,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  relatedImage: {
    width: 50,
    height: 50,
    borderRadius: Radius.md,
  },
  cta: {
    marginTop: Spacing.seven,
    paddingHorizontal: Spacing.five,
    paddingVertical: Spacing.six,
    gap: Spacing.three,
  },
});

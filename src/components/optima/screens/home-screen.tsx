import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, View } from 'react-native';

import { articles, products, trustStats } from '@/constants/optima-data';
import { Radius, Spacing } from '@/constants/theme';

import type { OptimaNavigation } from '../navigation';
import { AppText, Button, Card, Icon, IconButton, SectionHeading, Tag } from '../ui';
import { useOptimaTheme } from '../theme-provider';

export function HomeScreen({ nav }: { nav: OptimaNavigation }) {
  const { colors } = useOptimaTheme();
  const featured = products[0];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <View style={styles.appBar}>
        <View style={styles.brand}>
          <View style={[styles.brandMark, { backgroundColor: colors.primary }]}>
            <Icon name="science" size={18} color={colors.primaryForeground} />
          </View>
          <View>
            <AppText style={styles.brandName}>Optima</AppText>
            <AppText variant="eyebrow" color={colors.textSecondary} style={styles.brandEyebrow}>
              Life Science
            </AppText>
          </View>
        </View>
        <View style={styles.appBarActions}>
          <IconButton
            icon="search"
            label="Search products and articles"
            onPress={() => nav.go('products')}
          />
          <IconButton
            icon="notifications"
            label="Open notifications and account portal"
            badge
            onPress={nav.openCustomer}
          />
        </View>
      </View>

      <View
        style={[
          styles.hero,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}>
        <View style={styles.heroImageWrap}>
          <Image
            source={require('@/assets/images/optima/hero-farm.png')}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={220}
            accessibilityLabel="Bright modern poultry house with healthy broiler flock"
          />
          <LinearGradient
            colors={['transparent', `${colors.card}8C`, colors.card]}
            locations={[0, 0.62, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View style={styles.heroCopy}>
          <Tag label="Feed science since 1994" />
          <AppText variant="headline" style={styles.heroTitle}>
            Nutrition that holds up in the barn, not just the trial.
          </AppText>
          <AppText variant="bodySmall" color={colors.textSecondary} style={styles.heroBody}>
            Supplements, premixes and technical support for poultry producers — backed by in-house
            laboratories and field data from 19 countries.
          </AppText>
          <View style={styles.heroActions}>
            <Button
              label="Explore products"
              icon="arrowRight"
              onPress={() => nav.go('products')}
            />
            <Button label="Talk to an expert" variant="ghost" onPress={() => nav.go('contact')} />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View
          style={[
            styles.trustStrip,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}>
          {trustStats.map((stat, index) => (
            <View
              key={stat.label}
              style={[
                styles.trustItem,
                index > 0 && { borderLeftWidth: 1, borderLeftColor: colors.border },
              ]}>
              <AppText variant="metric" color={colors.primary} style={styles.trustMetric}>
                {stat.value}
              </AppText>
              <AppText variant="caption" color={colors.textSecondary} style={styles.centerText}>
                {stat.label}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Flagship" title="OptiBetain" />
        <Card
          onPress={() => nav.openProduct(featured.id)}
          accessibilityLabel={`Open ${featured.name}`}
          style={styles.featureCard}>
          <View style={styles.featureTop}>
            <Image source={featured.image} style={styles.featureImage} contentFit="cover" />
            <View style={styles.featureCopy}>
              <AppText variant="bodySmall" style={styles.boldText}>
                {featured.headline}
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                {featured.tagline}
              </AppText>
              <View style={styles.inlineAction}>
                <AppText variant="button" color={colors.primary}>
                  View product page
                </AppText>
                <Icon name="chevronRight" size={14} color={colors.primary} />
              </View>
            </View>
          </View>
          <View style={[styles.scienceStrip, { borderTopColor: colors.border }]}>
            {featured.science.slice(0, 3).map((item, index) => (
              <View
                key={item.label}
                style={[
                  styles.scienceItem,
                  index > 0 && { borderLeftWidth: 1, borderLeftColor: colors.border },
                ]}>
                <AppText variant="bodySmall" style={styles.boldText}>
                  {item.metric}
                </AppText>
                <AppText variant="eyebrow" color={colors.textSecondary}>
                  {item.label}
                </AppText>
              </View>
            ))}
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Decision tools" title="Work it out first" />
        <View style={styles.quickGrid}>
          <QuickTile
            icon="calculator"
            title="Dosage calculator"
            body="Grams per batch, by species"
            onPress={() => nav.go('tools')}
          />
          <QuickTile
            icon="trend"
            title="ROI calculator"
            body="Return per 1,000 birds"
            onPress={() => nav.go('tools')}
          />
          <QuickTile
            icon="document"
            title="Brochures"
            body="Specs and dossiers"
            onPress={() => nav.openProduct(featured.id)}
          />
          <QuickTile
            icon="support"
            title="Talk to an expert"
            body="Reply within one day"
            onPress={() => nav.go('contact')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading title="Product range" action="See all" onAction={() => nav.go('products')} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productRail}>
          {products.map((product) => (
            <Card
              key={product.id}
              onPress={() => nav.openProduct(product.id)}
              accessibilityLabel={`Open ${product.name}`}
              style={styles.productCard}>
              <Image source={product.image} style={styles.productImage} contentFit="cover" />
              <View style={styles.productCopy}>
                <AppText variant="eyebrow" color={colors.primary}>
                  {product.category}
                </AppText>
                <AppText variant="bodySmall" style={styles.boldText}>
                  {product.name}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary} numberOfLines={2}>
                  {product.tagline}
                </AppText>
              </View>
            </Card>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Our commitment" title="Why producers stay" />
        <View style={styles.stack}>
          <ValueRow
            icon="lab"
            title="In-house analytics"
            body="Every batch assayed before dispatch, with a certificate of analysis on request."
          />
          <ValueRow
            icon="shield"
            title="Field-validated dosing"
            body="Recommendations built from commercial flock data, not only pen trials."
          />
          <ValueRow
            icon="support"
            title="Named technical contact"
            body="A nutritionist who knows your formulation and your barn."
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading
          title="From the knowledge centre"
          action="Browse"
          onAction={() => nav.go('learn')}
        />
        <View style={styles.stack}>
          {articles.slice(0, 2).map((article) => (
            <Card
              key={article.id}
              onPress={() => nav.openArticle(article.id)}
              accessibilityLabel={`Open ${article.title}`}
              style={styles.articleCard}>
              <Image source={article.image} style={styles.articleImage} contentFit="cover" />
              <View style={styles.articleCopy}>
                <AppText variant="eyebrow" color={colors.primary}>
                  {article.topic}
                </AppText>
                <AppText variant="bodySmall" style={styles.boldText} numberOfLines={2}>
                  {article.title}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  {article.readTime}
                </AppText>
              </View>
            </Card>
          ))}
        </View>
      </View>

      <View style={[styles.closingCta, { backgroundColor: colors.primary }]}>
        <AppText variant="section" color={colors.primaryForeground}>
          Not sure which product fits your ration?
        </AppText>
        <AppText variant="bodySmall" color="rgba(255,255,255,0.85)">
          Send us your current formulation and flock performance. A nutritionist will come back with
          a specific recommendation.
        </AppText>
        <Button
          label="Submit an enquiry"
          icon="arrowRight"
          variant="secondary"
          onPress={() => nav.go('contact')}
          style={styles.closingButton}
        />
      </View>
    </ScrollView>
  );
}

function QuickTile({
  icon,
  title,
  body,
  onPress,
}: {
  icon: 'calculator' | 'trend' | 'document' | 'support';
  title: string;
  body: string;
  onPress: () => void;
}) {
  const { colors } = useOptimaTheme();
  return (
    <Card onPress={onPress} accessibilityLabel={title} style={styles.quickCard}>
      <View style={[styles.quickIcon, { backgroundColor: colors.primarySoft }]}>
        <Icon name={icon} size={18} color={colors.primary} />
      </View>
      <AppText variant="bodySmall" style={styles.boldText}>
        {title}
      </AppText>
      <AppText variant="caption" color={colors.textSecondary}>
        {body}
      </AppText>
    </Card>
  );
}

function ValueRow({
  icon,
  title,
  body,
}: {
  icon: 'lab' | 'shield' | 'support';
  title: string;
  body: string;
}) {
  const { colors } = useOptimaTheme();
  return (
    <View style={[styles.valueRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.valueIcon, { backgroundColor: colors.backgroundElement }]}>
        <Icon name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.flex}>
        <AppText variant="bodySmall" style={styles.boldText}>
          {title}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          {body}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 112 },
  appBar: {
    minHeight: 56,
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 36, height: 36, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 15, lineHeight: 17, fontWeight: '600' },
  brandEyebrow: { marginTop: 2, letterSpacing: 1.4 },
  appBarActions: { flexDirection: 'row', gap: 6 },
  hero: {
    marginHorizontal: Spacing.five,
    marginTop: Spacing.seven,
    borderWidth: 1,
    borderRadius: Radius.xxl,
    overflow: 'hidden',
  },
  heroImageWrap: { height: 176 },
  heroCopy: { marginTop: -40, padding: Spacing.five, paddingTop: 0, gap: Spacing.three },
  heroTitle: { fontSize: 26, lineHeight: 30, fontWeight: '600' },
  heroBody: { fontSize: 14, lineHeight: 21 },
  heroActions: { marginTop: 4, gap: Spacing.two },
  section: { paddingHorizontal: Spacing.five, paddingTop: Spacing.seven, gap: 14 },
  trustStrip: { flexDirection: 'row', borderWidth: 1, borderRadius: Radius.xl, overflow: 'hidden' },
  trustItem: { flex: 1, minHeight: 86, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.two, gap: 4 },
  trustMetric: { fontSize: 18 },
  centerText: { textAlign: 'center' },
  featureCard: { overflow: 'hidden' },
  featureTop: { minHeight: 174, flexDirection: 'row' },
  featureImage: { width: '38%', minHeight: 174 },
  featureCopy: { flex: 1, padding: Spacing.four, gap: Spacing.two },
  inlineAction: { marginTop: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4 },
  scienceStrip: { minHeight: 62, borderTopWidth: 1, flexDirection: 'row' },
  scienceItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 4 },
  boldText: { fontWeight: '700' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickCard: { flexBasis: '47%', flexGrow: 1, minHeight: 132, padding: 14, gap: Spacing.two },
  quickIcon: { width: 36, height: 36, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  productRail: { gap: 10, paddingRight: Spacing.five },
  productCard: { width: 172 },
  productImage: { width: '100%', height: 112 },
  productCopy: { minHeight: 102, padding: Spacing.three, gap: 4 },
  stack: { gap: 10 },
  valueRow: { minHeight: 92, borderWidth: 1, borderRadius: Radius.xl, padding: 14, flexDirection: 'row', gap: 14 },
  valueIcon: { width: 36, height: 36, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  articleCard: { minHeight: 94, padding: Spacing.three, flexDirection: 'row', alignItems: 'center', gap: 14 },
  articleImage: { width: 68, height: 68, borderRadius: Radius.md },
  articleCopy: { flex: 1, gap: 4 },
  closingCta: { marginHorizontal: Spacing.five, marginTop: Spacing.seven, borderRadius: Radius.xxl, padding: Spacing.five, gap: Spacing.three },
  closingButton: { alignSelf: 'flex-start', marginTop: 4 },
  flex: { flex: 1 },
});

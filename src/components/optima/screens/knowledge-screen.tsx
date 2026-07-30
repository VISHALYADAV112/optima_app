import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';

import { articles, knowledgeTopics, type Article } from '@/constants/optima-data';
import { Radius, Spacing } from '@/constants/theme';

import type { OptimaNavigation } from '../navigation';
import {
  AppText,
  Button,
  Card,
  Chip,
  HorizontalRail,
  Icon,
  IconButton,
  ProgressBar,
  SectionHeading,
  Tag,
} from '../ui';
import { useOptimaTheme } from '../theme-provider';

const learningPaths = [
  {
    title: 'Broiler summer readiness',
    detail: 'Ventilation, feed timing and osmolyte strategy',
    completed: 4,
    total: 6,
  },
  {
    title: 'Reading feed lab reports',
    detail: 'Proximate analysis, mycotoxins and amino acids',
    completed: 1,
    total: 5,
  },
];

export function KnowledgeScreen({ nav }: { nav: OptimaNavigation }) {
  const { colors } = useOptimaTheme();
  const [topic, setTopic] = useState(knowledgeTopics[0]);

  const results = useMemo(
    () => (topic === knowledgeTopics[0] ? articles : articles.filter((item) => item.topic === topic)),
    [topic],
  );
  const featured = articles[0];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <AppText variant="title">Knowledge centre</AppText>
        <AppText variant="bodySmall" color={colors.textSecondary}>
          Practical poultry science for people who run farms, mills and integrations.
        </AppText>
        <HorizontalRail>
          {knowledgeTopics.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={topic === item}
              onPress={() => setTopic(item)}
            />
          ))}
        </HorizontalRail>
      </View>

      {topic === knowledgeTopics[0] ? (
        <>
          <View style={styles.section}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open ${featured.title}`}
              onPress={() => nav.openArticle(featured.id)}
              style={({ pressed }) => [
                styles.feature,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  opacity: pressed ? 0.84 : 1,
                },
              ]}>
              <Image source={featured.image} style={styles.featureImage} contentFit="cover" />
              <View style={styles.featureCopy}>
                <Tag label="Editor's pick" tone="accent" />
                <AppText variant="section">{featured.title}</AppText>
                <AppText variant="bodySmall" color={colors.textSecondary}>
                  {featured.excerpt}
                </AppText>
                <View style={styles.metaRow}>
                  <Icon name="clock" size={14} color={colors.textSecondary} />
                  <AppText variant="caption" color={colors.textSecondary}>
                    {featured.readTime}
                  </AppText>
                </View>
              </View>
            </Pressable>
          </View>

          <View style={styles.section}>
            <SectionHeading eyebrow="Guided learning" title="Learning paths" />
            <View style={styles.list}>
              {learningPaths.map((path) => {
                const progress = path.completed / path.total;
                return (
                  <Card key={path.title} style={styles.pathCard}>
                    <View style={styles.pathHeader}>
                      <View style={[styles.pathIcon, { backgroundColor: colors.primarySoft }]}>
                        <Icon name="learn" size={19} color={colors.primary} />
                      </View>
                      <View style={styles.flex}>
                        <AppText variant="bodySmall" style={styles.bold}>
                          {path.title}
                        </AppText>
                        <AppText variant="caption" color={colors.textSecondary}>
                          {path.detail}
                        </AppText>
                      </View>
                      <AppText variant="bodySmall" color={colors.primary} style={styles.bold}>
                        {Math.round(progress * 100)}%
                      </AppText>
                    </View>
                    <ProgressBar value={progress} />
                    <AppText variant="caption" color={colors.textSecondary}>
                      {path.completed} of {path.total} lessons complete
                    </AppText>
                  </Card>
                );
              })}
            </View>
          </View>
        </>
      ) : null}

      <View style={styles.section}>
        <SectionHeading
          eyebrow={`${results.length} ${results.length === 1 ? 'item' : 'items'}`}
          title={topic === knowledgeTopics[0] ? 'Latest in the library' : topic}
        />

        {results.length ? (
          <View style={styles.list}>
            {results.map((article) => (
              <ArticleCard key={article.id} article={article} nav={nav} />
            ))}
          </View>
        ) : (
          <View style={[styles.empty, { borderColor: colors.border }]}>
            <Icon name="document" size={24} color={colors.primary} />
            <AppText variant="section">Nothing published here yet</AppText>
            <AppText color={colors.textSecondary} style={styles.center}>
              Browse all topics or ask the technical team to cover this subject.
            </AppText>
            <Button label="View all topics" variant="secondary" onPress={() => setTopic('All topics')} />
          </View>
        )}
      </View>

      <View style={styles.suggestion}>
        <View
          style={[
            styles.suggestionInner,
            { borderColor: colors.border, backgroundColor: colors.backgroundElement },
          ]}>
          <Icon name="learn" size={21} color={colors.primary} />
          <View style={styles.flex}>
            <AppText variant="bodySmall" style={styles.bold}>
              Want a topic covered?
            </AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              Tell us what you are working through on farm and the technical team can prepare a
              guide.
            </AppText>
            <Pressable onPress={() => nav.startEnquiry('Knowledge centre topic')}>
              <AppText variant="button" color={colors.primary} style={styles.suggestAction}>
                Suggest a topic
              </AppText>
            </Pressable>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function ArticleCard({
  article,
  nav,
}: {
  article: Article;
  nav: OptimaNavigation;
}) {
  const { colors } = useOptimaTheme();

  return (
    <Card
      onPress={() => nav.openArticle(article.id)}
      accessibilityLabel={`Open ${article.title}`}
      style={styles.articleCard}>
      <View>
        <Image source={article.image} style={styles.articleImage} contentFit="cover" />
        {article.kind === 'Video' ? (
          <View style={[StyleSheet.absoluteFill, styles.videoOverlay]}>
            <Icon name="play" size={22} color="#FFFFFF" />
          </View>
        ) : null}
      </View>
      <View style={styles.articleCopy}>
        <View style={styles.metaRow}>
          <Tag label={article.kind} tone={article.kind === 'Video' ? 'accent' : 'primary'} />
          <AppText variant="caption" color={colors.textSecondary}>
            {article.topic}
          </AppText>
        </View>
        <AppText variant="bodySmall" style={styles.bold} numberOfLines={2}>
          {article.title}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          {article.readTime}
        </AppText>
      </View>
      <Icon name="chevronRight" size={16} color={colors.textSecondary} />
    </Card>
  );
}

export function ArticleScreen({
  article,
  nav,
}: {
  article: Article;
  nav: OptimaNavigation;
}) {
  const { colors } = useOptimaTheme();
  const [saved, setSaved] = useState(false);
  const related = articles.filter((item) => item.id !== article.id).slice(0, 2);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.articleContent}
      showsVerticalScrollIndicator={false}>
      <View style={styles.articleHero}>
        <Image source={article.image} style={StyleSheet.absoluteFill} contentFit="cover" />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} />
        <View style={styles.heroBar}>
          <IconButton icon="chevronLeft" label="Back" onPress={nav.back} />
          <View style={styles.heroActions}>
            <IconButton
              icon="bookmark"
              label={saved ? 'Remove bookmark' : 'Save article'}
              selected={saved}
              onPress={() => setSaved((current) => !current)}
            />
            <IconButton
              icon="share"
              label="Share article"
              onPress={() =>
                Share.share({
                  title: article.title,
                  message: `${article.title}\n${article.excerpt}`,
                })
              }
            />
          </View>
        </View>
      </View>

      <View style={styles.articleLead}>
        <View style={styles.metaRow}>
          <Tag label={article.topic} />
          <Icon name="clock" size={14} color={colors.textSecondary} />
          <AppText variant="caption" color={colors.textSecondary}>
            {article.readTime}
          </AppText>
        </View>
        <AppText variant="headline">{article.title}</AppText>
        <AppText color={colors.textSecondary}>{article.excerpt}</AppText>
      </View>

      <View style={styles.articleBody}>
        {article.sections.map((section) => (
          <View key={section.heading} style={styles.articleSection}>
            <AppText variant="section">{section.heading}</AppText>
            {section.paragraphs.map((paragraph) => (
              <AppText key={paragraph} color={colors.textSecondary}>
                {paragraph}
              </AppText>
            ))}
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View
          style={[
            styles.reviewed,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}>
          <AppText variant="eyebrow" color={colors.primary}>
            Reviewed by
          </AppText>
          <View style={styles.reviewerRow}>
            <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
              <AppText variant="bodySmall" color={colors.primary} style={styles.bold}>
                RK
              </AppText>
            </View>
            <View style={styles.flex}>
              <AppText variant="bodySmall" style={styles.bold}>
                Dr. Ranjit Kulkarni
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Head of Technical Services
              </AppText>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading title="Keep reading" />
        <View style={styles.list}>
          {related.map((item) => (
            <ArticleCard key={item.id} article={item} nav={nav} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Button
          label="Ask the technical team about this"
          onPress={() => nav.startEnquiry(article.title)}
        />
      </View>
    </ScrollView>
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
  section: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.seven,
    gap: Spacing.three,
  },
  feature: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  featureImage: {
    width: '100%',
    height: 185,
  },
  featureCopy: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  list: {
    gap: Spacing.three,
  },
  pathCard: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  pathHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  pathIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  articleCard: {
    minHeight: 100,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  articleImage: {
    width: 78,
    height: 78,
    borderRadius: Radius.md,
  },
  videoOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.36)',
    borderRadius: Radius.md,
  },
  articleCopy: {
    flex: 1,
    minHeight: 76,
    justifyContent: 'space-between',
    gap: 4,
  },
  empty: {
    minHeight: 260,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: Radius.lg,
    padding: Spacing.six,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  center: {
    textAlign: 'center',
  },
  suggestion: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.seven,
  },
  suggestionInner: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: Radius.lg,
    padding: Spacing.four,
    flexDirection: 'row',
    gap: Spacing.three,
  },
  suggestAction: {
    marginTop: Spacing.two,
  },
  articleContent: {
    paddingBottom: 112,
  },
  articleHero: {
    height: 270,
  },
  heroBar: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.two,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  articleLead: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.five,
    gap: Spacing.three,
  },
  articleBody: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.seven,
    gap: Spacing.six,
  },
  articleSection: {
    gap: Spacing.three,
  },
  reviewed: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  reviewerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  bold: {
    fontWeight: '700',
  },
});

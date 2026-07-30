import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { categories, products, type Species } from '@/constants/optima-data';
import { Radius, Spacing } from '@/constants/theme';

import type { OptimaNavigation } from '../navigation';
import {
  AppText,
  Card,
  Chip,
  HorizontalRail,
  Icon,
  IconButton,
} from '../ui';
import { useOptimaTheme } from '../theme-provider';

const speciesOptions: { id: Species | 'all'; label: string }[] = [
  { id: 'all', label: 'All birds' },
  { id: 'broiler', label: 'Broiler' },
  { id: 'layer', label: 'Layer' },
  { id: 'breeder', label: 'Breeder' },
];

export function CatalogScreen({ nav }: { nav: OptimaNavigation }) {
  const { colors } = useOptimaTheme();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [species, setSpecies] = useState<Species | 'all'>('all');

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return products.filter((product) => {
      const matchesQuery =
        !normalized ||
        product.name.toLowerCase().includes(normalized) ||
        product.tagline.toLowerCase().includes(normalized) ||
        product.category.toLowerCase().includes(normalized);
      const matchesCategory = category === categories[0] || product.category === category;
      const matchesSpecies = species === 'all' || product.species.includes(species);
      return matchesQuery && matchesCategory && matchesSpecies;
    });
  }, [category, query, species]);

  const clearFilters = () => {
    setQuery('');
    setCategory(categories[0]);
    setSpecies('all');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <AppText variant="title">Products</AppText>
            <AppText variant="bodySmall" color={colors.textSecondary}>
              {products.length} formulations for commercial poultry
            </AppText>
          </View>
          <IconButton
            icon="filter"
            label="Clear product filters"
            selected={category !== categories[0] || species !== 'all'}
            onPress={clearFilters}
          />
        </View>

        <View
          style={[
            styles.searchField,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}>
          <Icon name="search" size={19} color={colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search products or challenges"
            placeholderTextColor={colors.textSecondary}
            style={[styles.searchInput, { color: colors.text }]}
            returnKeyType="search"
          />
          {query ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              hitSlop={8}>
              <Icon name="close" size={17} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.filters}>
        <HorizontalRail>
          {categories.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={category === item}
              onPress={() => setCategory(item)}
            />
          ))}
        </HorizontalRail>
        <HorizontalRail>
          {speciesOptions.map((item) => (
            <Chip
              key={item.id}
              label={item.label}
              selected={species === item.id}
              onPress={() => setSpecies(item.id)}
            />
          ))}
        </HorizontalRail>
      </View>

      <View style={styles.results}>
        <AppText variant="caption" color={colors.textSecondary}>
          {results.length} {results.length === 1 ? 'result' : 'results'}
        </AppText>

        {results.length ? (
          results.map((product) => (
            <Card
              key={product.id}
              onPress={() => nav.openProduct(product.id)}
              accessibilityLabel={`Open ${product.name}`}>
              <View style={styles.productRow}>
                <Image source={product.image} style={styles.productImage} contentFit="cover" />
                <View style={styles.productCopy}>
                  <AppText variant="eyebrow" color={colors.primary}>
                    {product.category}
                  </AppText>
                  <AppText variant="section">{product.name}</AppText>
                  <AppText variant="bodySmall" color={colors.textSecondary} numberOfLines={2}>
                    {product.tagline}
                  </AppText>
                  <AppText variant="caption" color={colors.textSecondary} style={styles.form}>
                    {product.form}
                  </AppText>
                </View>
                <Icon name="chevronRight" size={17} color={colors.textSecondary} />
              </View>
              <View style={[styles.speciesRow, { borderTopColor: colors.border }]}>
                {product.species.map((item) => (
                  <View
                    key={item}
                    style={[styles.speciesBadge, { backgroundColor: colors.backgroundElement }]}>
                    <AppText variant="caption" style={styles.capitalize}>
                      {item}
                    </AppText>
                  </View>
                ))}
                <AppText
                  variant="caption"
                  color={colors.primary}
                  style={styles.primaryMetric}>
                  {product.science[0].metric} {product.science[0].label}
                </AppText>
              </View>
            </Card>
          ))
        ) : (
          <View style={[styles.empty, { borderColor: colors.border }]}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}>
              <Icon name="packageSearch" size={23} color={colors.primary} />
            </View>
            <AppText variant="section">No products match that</AppText>
            <AppText color={colors.textSecondary} style={styles.emptyBody}>
              Try a broader category or tell the technical team what you are seeing in the flock.
            </AppText>
            <Pressable accessibilityRole="button" onPress={clearFilters}>
              <AppText variant="button" color={colors.primary}>
                Clear filters
              </AppText>
            </Pressable>
          </View>
        )}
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
    gap: Spacing.five,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.three,
  },
  headerCopy: {
    flex: 1,
    gap: 5,
  },
  searchField: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  searchInput: {
    flex: 1,
    minHeight: 48,
    fontSize: 15,
    letterSpacing: 0,
  },
  filters: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.five,
    gap: Spacing.three,
  },
  results: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.five,
    gap: Spacing.three,
  },
  productRow: {
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  productImage: {
    width: 88,
    height: 88,
    borderRadius: Radius.md,
  },
  productCopy: {
    flex: 1,
    minHeight: 88,
    gap: 3,
  },
  form: {
    marginTop: 'auto',
  },
  speciesRow: {
    minHeight: 44,
    borderTopWidth: 1,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  speciesBadge: {
    borderRadius: 11,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  capitalize: {
    textTransform: 'capitalize',
  },
  primaryMetric: {
    marginLeft: 'auto',
    fontWeight: '700',
  },
  empty: {
    minHeight: 290,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.six,
    gap: Spacing.three,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBody: {
    textAlign: 'center',
    maxWidth: 310,
  },
});

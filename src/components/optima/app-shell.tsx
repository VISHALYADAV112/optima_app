import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { articles, products } from '@/constants/optima-data';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';

import type { OptimaNavigation, Overlay, PublicTab } from './navigation';
import { ArticleScreen, KnowledgeScreen } from './screens/knowledge-screen';
import { CatalogScreen } from './screens/catalog-screen';
import { CustomerDashboard } from './screens/customer-dashboard';
import { AuthScreen } from './screens/auth-screen';
import { EnquiryScreen } from './screens/enquiry-screen';
import { HomeScreen } from './screens/home-screen';
import { ProductScreen } from './screens/product-screen';
import { ToolsScreen } from './screens/tools-screen';
import { SalesDashboard } from './screens/sales-dashboard';
import { useAuth } from './auth-provider';
import { usePortalData } from '@/hooks/use-portal-data';
import type { AppRole } from '@/types/database';
import { useOptimaTheme } from './theme-provider';
import { AppText, Icon, type IconName } from './ui';

const tabs: { id: PublicTab; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'products', label: 'Products', icon: 'products' },
  { id: 'tools', label: 'Tools', icon: 'tools' },
  { id: 'learn', label: 'Learn', icon: 'learn' },
  { id: 'contact', label: 'Enquire', icon: 'contact' },
];

export function OptimaApp() {
  const { colors, mode } = useOptimaTheme();
  const { session, profile, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<PublicTab>('home');
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [portalMode, setPortalMode] = useState<'none' | 'auth' | AppRole>('none');
  const [previewRole, setPreviewRole] = useState<AppRole | null>(null);
  const [enquirySubject, setEnquirySubject] = useState<string | undefined>();

  const activeRole = previewRole ?? profile?.role ?? 'customer';
  const portalData = usePortalData(session?.user.id, activeRole, Boolean(previewRole));
  const resolvedPortalMode =
    portalMode === 'auth' && session && profile ? profile.role : portalMode;

  const go = useCallback((nextTab: PublicTab) => {
    setEnquirySubject(undefined);
    setPortalMode('none');
    setPreviewRole(null);
    setOverlay(null);
    setTab(nextTab);
  }, []);

  const nav = useMemo<OptimaNavigation>(
    () => ({
      go,
      openProduct: (id) => {
        setPortalMode('none');
        setPreviewRole(null);
        setOverlay({ type: 'product', id });
      },
      openArticle: (id) => {
        setPortalMode('none');
        setPreviewRole(null);
        setOverlay({ type: 'article', id });
      },
      openCustomer: () => {
        setOverlay(null);
        setPortalMode(session && profile ? profile.role : 'auth');
      },
      startEnquiry: (subject) => {
        setEnquirySubject(subject);
        setPortalMode('none');
        setPreviewRole(null);
        setOverlay(null);
        setTab('contact');
      },
      back: () => setOverlay(null),
    }),
    [go, profile, session],
  );

  let screen: React.ReactNode;
  let screenKey: string = tab;

  if (resolvedPortalMode === 'auth') {
    screenKey = 'auth';
    screen = (
      <AuthScreen
        onBack={() => setPortalMode('none')}
        onPreview={(role) => {
          setPreviewRole(role);
          setPortalMode(role);
        }}
      />
    );
  } else if (resolvedPortalMode === 'customer') {
    screenKey = 'customer';
    screen = (
      <CustomerDashboard
        nav={nav}
        profile={profile}
        data={portalData.customerData}
        preview={previewRole === 'customer'}
        loading={portalData.loading}
        error={portalData.error}
        onRefresh={portalData.refresh}
        onSignOut={async () => {
          await signOut();
          setPortalMode('none');
        }}
        onExit={() => {
          setPortalMode('none');
          setPreviewRole(null);
          setTab('home');
        }}
      />
    );
  } else if (resolvedPortalMode === 'salesperson') {
    screenKey = 'salesperson';
    screen = (
      <SalesDashboard
        profile={profile}
        data={portalData.salesData}
        preview={previewRole === 'salesperson'}
        loading={portalData.loading}
        error={portalData.error}
        onRefresh={portalData.refresh}
        onSignOut={async () => {
          await signOut();
          setPortalMode('none');
        }}
        onExit={() => {
          setPortalMode('none');
          setPreviewRole(null);
          setTab('home');
        }}
      />
    );
  } else if (overlay?.type === 'product') {
    const product = products.find((item) => item.id === overlay.id) ?? products[0];
    screenKey = `product-${product.id}`;
    screen = <ProductScreen product={product} nav={nav} />;
  } else if (overlay?.type === 'article') {
    const article = articles.find((item) => item.id === overlay.id) ?? articles[0];
    screenKey = `article-${article.id}`;
    screen = <ArticleScreen article={article} nav={nav} />;
  } else if (tab === 'products') {
    screen = <CatalogScreen nav={nav} />;
  } else if (tab === 'tools') {
    screen = <ToolsScreen nav={nav} />;
  } else if (tab === 'learn') {
    screen = <KnowledgeScreen nav={nav} />;
  } else if (tab === 'contact') {
    screenKey = `contact-${enquirySubject ?? 'general'}`;
    screen = <EnquiryScreen nav={nav} subject={enquirySubject} />;
  } else {
    screen = <HomeScreen nav={nav} />;
  }

  return (
    <View style={[styles.stage, { backgroundColor: colors.backgroundElement }]}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <SafeAreaView
        edges={['top']}
        style={[
          styles.app,
          {
            backgroundColor: colors.background,
            borderColor: colors.border,
          },
        ]}>
        <Animated.View key={screenKey} entering={FadeIn.duration(220)} style={styles.screen}>
          {screen}
        </Animated.View>

        {resolvedPortalMode === 'none' ? (
          <View
            style={[
              styles.tabBar,
              {
                minHeight: 68 + Math.max(insets.bottom, 8),
                paddingBottom: Math.max(insets.bottom, 8),
                backgroundColor: colors.tabBar,
                borderTopColor: colors.border,
              },
            ]}>
            {tabs.map((item) => {
              const active = tab === item.id && !overlay;

              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={item.label}
                  onPress={() => go(item.id)}
                  style={({ pressed }) => [
                    styles.tab,
                    {
                      backgroundColor: 'transparent',
                      opacity: pressed ? 0.68 : 1,
                    },
                  ]}>
                  <Icon
                    name={item.icon}
                    size={21}
                    color={active ? colors.primary : colors.textSecondary}
                    strokeWidth={active ? 2.4 : 1.8}
                  />
                  <AppText
                    variant="caption"
                    color={active ? colors.primary : colors.textSecondary}
                    numberOfLines={1}
                    style={active ? styles.activeLabel : undefined}>
                    {item.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    alignItems: 'center',
  },
  app: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    borderLeftWidth: Platform.OS === 'web' ? 1 : 0,
    borderRightWidth: Platform.OS === 'web' ? 1 : 0,
  },
  screen: {
    flex: 1,
  },
  tabBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 7,
    paddingHorizontal: Spacing.two,
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    height: 56,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  activeLabel: {
    fontWeight: '700',
  },
});

import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import {
  customerOrders,
  customerResources,
  products,
} from '@/constants/optima-data';
import { Radius, Spacing } from '@/constants/theme';
import { signedDocumentUrl } from '@/lib/portal-data';
import type { CustomerPortalData, PortalDocument, PortalOrder } from '@/lib/portal-data';
import type { Profile } from '@/types/database';

import type { OptimaNavigation } from '../navigation';
import {
  AppText,
  Button,
  Card,
  Divider,
  Icon,
  IconButton,
  ProgressBar,
  SectionHeading,
  Tag,
} from '../ui';
import { useOptimaTheme } from '../theme-provider';

const shipmentMilestones = [
  { label: 'Order confirmed', date: '24 Jul', complete: true },
  { label: 'Dispatched', date: '28 Jul', complete: true },
  { label: 'In transit', date: '30 Jul', complete: true, current: true },
  { label: 'Delivery', date: '02 Aug', complete: false },
];

export function CustomerDashboard({
  nav,
  onExit,
  onSignOut,
  onRefresh,
  profile,
  data,
  preview,
  loading,
  error,
}: {
  nav: OptimaNavigation;
  onExit: () => void;
  onSignOut: () => void;
  onRefresh: () => void;
  profile: Profile | null;
  data: CustomerPortalData | null;
  preview: boolean;
  loading: boolean;
  error: string | null;
}) {
  const { colors, mode, toggleMode } = useOptimaTheme();
  const [notificationsRead, setNotificationsRead] = useState(false);
  const orders: PortalOrder[] = preview ? customerOrders : (data?.orders ?? []);
  const resources: PortalDocument[] = preview
    ? customerResources.map((resource, index) => ({
        id: `preview-${index}`,
        title: resource.title,
        meta: resource.meta,
        storagePath: '',
      }))
    : (data?.documents ?? []);
  const activeOrder = orders.find((order) => order.status.toLowerCase() !== 'delivered') ?? orders[0];
  const displayName = profile?.full_name || 'Vishal Yadav';
  const companyName = profile?.company_name || 'Sunrise Poultry Foods';
  const customerCode = profile?.customer_code || 'C-2841';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Pressable
            accessibilityRole="button"
            onPress={onExit}
            style={styles.backToExplore}
            hitSlop={8}>
            <Icon name="chevronLeft" size={16} color={colors.primary} />
            <AppText variant="button" color={colors.primary}>
              Explore
            </AppText>
          </Pressable>
          <View style={styles.headerActions}>
            <IconButton
              icon={mode === 'dark' ? 'sun' : 'moon'}
              label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
              onPress={toggleMode}
            />
            <IconButton
              icon="notifications"
              label="Mark notifications as read"
              badge={!notificationsRead}
              onPress={() => setNotificationsRead(true)}
            />
          </View>
        </View>

        <View style={styles.welcomeRow}>
          <View style={styles.flex}>
            <AppText variant="bodySmall" color={colors.textSecondary}>
              Thursday, 30 July 2026
            </AppText>
            <AppText variant="title">Good afternoon, {displayName.split(' ')[0]}</AppText>
            <AppText variant="bodySmall" color={colors.textSecondary}>
              {companyName} · Customer ID {customerCode}
            </AppText>
          </View>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <AppText variant="bodySmall" color={colors.primaryForeground} style={styles.bold}>
              {displayName
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase())
                .join('')}
            </AppText>
          </View>
        </View>
      </View>

      {preview ? (
        <View style={styles.noticeWrap}>
          <View style={[styles.notice, { backgroundColor: colors.accentSoft }]}>
            <Icon name="info" size={18} color={colors.warning} />
            <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
              Preview data. A signed-in customer sees only their own records through Supabase RLS.
            </AppText>
          </View>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
          <AppText variant="caption" color={colors.textSecondary}>
            Loading your account…
          </AppText>
        </View>
      ) : null}

      {error ? (
        <View style={styles.noticeWrap}>
          <View style={[styles.notice, { backgroundColor: colors.accentSoft }]}>
            <Icon name="info" size={18} color={colors.warning} />
            <AppText variant="caption" style={styles.flex}>
              {error}
            </AppText>
            <Pressable onPress={onRefresh} hitSlop={8}>
              <AppText variant="button" color={colors.primary}>
                Retry
              </AppText>
            </Pressable>
          </View>
        </View>
      ) : null}

      {activeOrder ? (
        <View style={styles.section}>
        <SectionHeading
          eyebrow="Active shipment"
          title={
            activeOrder.expectedDelivery
              ? `Arriving ${formatDeliveryDate(activeOrder.expectedDelivery)}`
              : 'Active order'
          }
          action="Track"
          onAction={() =>
            Alert.alert(
              `Shipment ${activeOrder.id}`,
              `${activeOrder.status}. ${activeOrder.expectedDelivery ? `Expected ${formatDeliveryDate(activeOrder.expectedDelivery)}.` : 'The delivery estimate will appear here once dispatched.'}`,
            )
          }
        />
        <Card style={styles.shipmentCard}>
          <View style={styles.shipmentLead}>
            <View style={[styles.truckIcon, { backgroundColor: colors.primarySoft }]}>
              <Icon name="truck" size={25} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <View style={styles.statusRow}>
                <Tag label={activeOrder.status} tone="success" />
                <AppText variant="caption" color={colors.textSecondary}>
                  {activeOrder.id}
                </AppText>
              </View>
              <AppText variant="section">{activeOrder.items}</AppText>
              <AppText variant="bodySmall" color={colors.textSecondary}>
                {activeOrder.shippingFrom || 'Pune warehouse'} → {activeOrder.shippingTo || companyName}
              </AppText>
            </View>
          </View>

          <View style={styles.etaBand}>
            <View>
              <AppText variant="eyebrow" color={colors.textSecondary}>
                Estimated arrival
              </AppText>
              <AppText variant="section">
                {activeOrder.expectedDelivery
                  ? formatDeliveryDate(activeOrder.expectedDelivery)
                  : 'To be confirmed'}
              </AppText>
            </View>
            <View style={styles.etaRight}>
              <AppText variant="eyebrow" color={colors.textSecondary}>
                Vehicle
              </AppText>
              <AppText variant="bodySmall" style={styles.bold}>
                {activeOrder.vehicle || 'Dispatch pending'}
              </AppText>
            </View>
          </View>

          <View style={styles.timeline}>
            <ProgressBar value={0.72} />
            <View style={styles.milestones}>
              {shipmentMilestones.map((milestone) => (
                <View key={milestone.label} style={styles.milestone}>
                  <View
                    style={[
                      styles.milestoneDot,
                      {
                        backgroundColor: milestone.complete
                          ? colors.primary
                          : colors.backgroundElement,
                        borderColor: milestone.current ? colors.accent : colors.border,
                        borderWidth: milestone.current ? 3 : 1,
                      },
                    ]}
                  />
                  <AppText
                    variant="caption"
                    color={milestone.complete ? colors.text : colors.textSecondary}
                    style={styles.milestoneLabel}>
                    {milestone.label}
                  </AppText>
                  <AppText variant="caption" color={colors.textSecondary}>
                    {milestone.date}
                  </AppText>
                </View>
              ))}
            </View>
          </View>
        </Card>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeading eyebrow="Workspace" title="What do you need?" />
        <View style={styles.quickGrid}>
          <DashboardAction
            icon="order"
            label="Orders"
            detail={`${orders.length} recent`}
            onPress={() => Alert.alert('Orders', 'Your recent orders are listed below.')}
          />
          <DashboardAction
            icon="invoice"
            label="Invoices"
            detail="All paid"
            onPress={() => Alert.alert('Invoices', 'Invoice INV-260784 is ready to download.')}
          />
          <DashboardAction
            icon="lab"
            label="Lab reports"
            detail="1 new"
            onPress={() => Alert.alert('Lab reports', 'The latest batch COA is ready.')}
          />
          <DashboardAction
            icon="support"
            label="Support"
            detail="Open ticket"
            onPress={() => nav.startEnquiry('Customer support')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading
          eyebrow="Commercial activity"
          title="Recent orders"
          action="View all"
          onAction={() => Alert.alert('All orders', 'Order history will open here.')}
        />
        <Card>
          {orders.length ? orders.map((order, index) => (
            <View key={order.id}>
              {index > 0 ? <Divider /> : null}
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  Alert.alert(
                    order.id,
                    `${order.items}\n${order.amount}\nStatus: ${order.status}`,
                  )
                }
                style={({ pressed }) => [styles.orderRow, { opacity: pressed ? 0.72 : 1 }]}>
                <View style={[styles.rowIcon, { backgroundColor: colors.primarySoft }]}>
                  <Icon name="order" size={18} color={colors.primary} />
                </View>
                <View style={styles.flex}>
                  <View style={styles.orderTitle}>
                    <AppText variant="bodySmall" style={styles.bold}>
                      {order.id}
                    </AppText>
                    <Tag
                      label={order.status}
                      tone={order.status === 'Delivered' ? 'neutral' : 'success'}
                    />
                  </View>
                  <AppText variant="caption" color={colors.textSecondary}>
                    {order.items}
                  </AppText>
                  <AppText variant="caption" color={colors.textSecondary}>
                    {order.date} · {order.amount}
                  </AppText>
                </View>
                <Icon name="chevronRight" size={16} color={colors.textSecondary} />
              </Pressable>
            </View>
          )) : (
            <View style={styles.emptyRow}>
              <Icon name="order" size={19} color={colors.primary} />
              <AppText variant="bodySmall" color={colors.textSecondary}>
                No orders are linked to this account yet.
              </AppText>
            </View>
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeading
          eyebrow="Your files"
          title="Latest documents"
          action="View all"
          onAction={() => Alert.alert('Document library', 'All customer documents will open here.')}
        />
        <Card>
          {resources.length ? resources.map((resource, index) => (
            <View key={resource.id}>
              {index > 0 ? <Divider /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Download ${resource.title}`}
                onPress={async () => {
                  if (preview || !resource.storagePath) {
                    Alert.alert(resource.title, 'Preview document selected.');
                    return;
                  }

                  try {
                    const url = await signedDocumentUrl(resource.storagePath);
                    if (url) await Linking.openURL(url);
                  } catch (reason) {
                    Alert.alert(
                      'Unable to open document',
                      reason instanceof Error ? reason.message : 'Please try again.',
                    );
                  }
                }}
                style={({ pressed }) => [
                  styles.resourceRow,
                  { opacity: pressed ? 0.72 : 1 },
                ]}>
                <View style={[styles.rowIcon, { backgroundColor: colors.backgroundElement }]}>
                  <Icon name="document" size={18} color={colors.primary} />
                </View>
                <View style={styles.flex}>
                  <AppText variant="bodySmall" style={styles.bold}>
                    {resource.title}
                  </AppText>
                  <AppText variant="caption" color={colors.textSecondary}>
                    {resource.meta}
                  </AppText>
                </View>
                <Icon name="download" size={17} color={colors.textSecondary} />
              </Pressable>
            </View>
          )) : (
            <View style={styles.emptyRow}>
              <Icon name="document" size={19} color={colors.primary} />
              <AppText variant="bodySmall" color={colors.textSecondary}>
                No documents have been published to your account.
              </AppText>
            </View>
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Recommended for you" title="Prepare for the next cycle" />
        <View
          style={[
            styles.recommendation,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <View style={styles.recommendationTop}>
            <View style={[styles.rowIcon, { backgroundColor: colors.accentSoft }]}>
              <Icon name="sparkle" size={19} color={colors.warning} />
            </View>
            <View style={styles.flex}>
              <AppText variant="bodySmall" style={styles.bold}>
                Review your summer inclusion rate
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Your next cycle starts on 9 August. The current dosing plan is based on June
                conditions.
              </AppText>
            </View>
          </View>
          <Button
            label={`Open ${products[0].name} plan`}
            variant="secondary"
            onPress={() => nav.openProduct(products[0].id)}
          />
        </View>
      </View>

      {!notificationsRead ? (
        <View style={styles.section}>
          <View
            style={[
              styles.notification,
              { backgroundColor: colors.accentSoft, borderColor: colors.accent },
            ]}>
            <Icon name="notifications" size={19} color={colors.warning} />
            <View style={styles.flex}>
              <AppText variant="bodySmall" style={styles.bold}>
                New batch certificate available
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                OptiBetain lot OB-260719 passed release testing on 29 July.
              </AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss notification"
              onPress={() => setNotificationsRead(true)}
              hitSlop={8}>
              <Icon name="close" size={17} color={colors.textSecondary} />
            </Pressable>
          </View>
        </View>
      ) : null}

      <View style={styles.footer}>
        <Button
          label="Contact customer support"
          icon="support"
          onPress={() => nav.startEnquiry('Customer support')}
        />
        {!preview ? <Button label="Refresh account" variant="secondary" onPress={onRefresh} /> : null}
        <Button
          label={preview ? 'Leave preview' : 'Sign out'}
          variant="ghost"
          icon="logout"
          onPress={preview ? onExit : onSignOut}
        />
      </View>
    </ScrollView>
  );
}

function DashboardAction({
  icon,
  label,
  detail,
  onPress,
}: {
  icon: 'order' | 'invoice' | 'lab' | 'support';
  label: string;
  detail: string;
  onPress: () => void;
}) {
  const { colors } = useOptimaTheme();

  return (
    <Card onPress={onPress} accessibilityLabel={label} style={styles.quickAction}>
      <View style={[styles.quickActionIcon, { backgroundColor: colors.primarySoft }]}>
        <Icon name={icon} size={21} color={colors.primary} />
      </View>
      <AppText variant="bodySmall" style={styles.bold}>
        {label}
      </AppText>
      <AppText variant="caption" color={colors.textSecondary}>
        {detail}
      </AppText>
    </Card>
  );
}

function formatDeliveryDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(
    new Date(value),
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: Spacing.seven,
  },
  header: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.two,
    gap: Spacing.five,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backToExplore: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.seven,
    gap: Spacing.three,
  },
  noticeWrap: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.five,
  },
  notice: {
    borderRadius: Radius.lg,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  loading: {
    minHeight: 80,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  shipmentCard: {
    padding: Spacing.four,
    gap: Spacing.five,
  },
  shipmentLead: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  truckIcon: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    marginBottom: 5,
  },
  etaBand: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  etaRight: {
    alignItems: 'flex-end',
  },
  timeline: {
    gap: Spacing.three,
  },
  milestones: {
    flexDirection: 'row',
  },
  milestone: {
    flex: 1,
    gap: 4,
  },
  milestoneDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: -21,
    marginBottom: Spacing.two,
  },
  milestoneLabel: {
    minHeight: 30,
    fontWeight: '700',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  quickAction: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 128,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  quickActionIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  orderRow: {
    minHeight: 96,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  orderTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  rowIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resourceRow: {
    minHeight: 72,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  emptyRow: {
    minHeight: 80,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  recommendation: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.four,
  },
  recommendationTop: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  notification: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  footer: {
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.seven,
    gap: Spacing.two,
  },
  flex: {
    flex: 1,
  },
  bold: {
    fontWeight: '700',
  },
});

import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import type { PortalOrder, SalesActivity, SalesEnquiry, SalesPortalData } from '@/lib/portal-data';
import type { Profile } from '@/types/database';
import { Radius, Spacing } from '@/constants/theme';

import { AppText, Button, Card, Divider, Icon, IconButton, SectionHeading, Tag } from '../ui';
import { useOptimaTheme } from '../theme-provider';

const previewOrders: PortalOrder[] = [
  {
    id: 'SO-10482',
    date: '24 Jul 2026',
    items: 'Sunrise Poultry Foods',
    amount: '₹6,20,000',
    status: 'In transit',
    expectedDelivery: '2026-08-02',
  },
  {
    id: 'SO-10461',
    date: '21 Jul 2026',
    items: 'Lakshmi Feeds & Farms',
    amount: '₹3,84,500',
    status: 'Processing',
  },
  {
    id: 'SO-10391',
    date: '02 Jul 2026',
    items: 'Deccan Broiler Integration',
    amount: '₹2,17,500',
    status: 'Delivered',
  },
];

const previewEnquiries: SalesEnquiry[] = [
  {
    id: 'ENQ-24817',
    name: 'Arun Patil',
    company: 'Patil Poultry Farm',
    intent: 'Technical advice · OptiBetain',
    region: 'Maharashtra',
    status: 'new',
    createdAt: '2026-07-30T06:30:00Z',
  },
  {
    id: 'ENQ-24809',
    name: 'Meera Reddy',
    company: 'Reddy Layer Farms',
    intent: 'Product pricing · OptiBind TX',
    region: 'Telangana',
    status: 'contacted',
    createdAt: '2026-07-29T11:00:00Z',
  },
];

const previewActivities: SalesActivity[] = [
  {
    id: 'ACT-1',
    title: 'Call Sunrise Poultry about August dosing plan',
    kind: 'Call',
    dueAt: '2026-07-30T10:30:00Z',
    completed: false,
  },
  {
    id: 'ACT-2',
    title: 'Send OptiBind proposal to Lakshmi Feeds',
    kind: 'Proposal',
    dueAt: '2026-07-30T13:00:00Z',
    completed: false,
  },
  {
    id: 'ACT-3',
    title: 'Review Coimbatore shipment exception',
    kind: 'Order',
    dueAt: '2026-07-30T15:30:00Z',
    completed: false,
  },
];

export function SalesDashboard({
  profile,
  data,
  preview,
  loading,
  error,
  onRefresh,
  onExit,
  onSignOut,
}: {
  profile: Profile | null;
  data: SalesPortalData | null;
  preview: boolean;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onExit: () => void;
  onSignOut: () => void;
}) {
  const { colors, mode, toggleMode } = useOptimaTheme();
  const [completed, setCompleted] = useState<string[]>([]);
  const orders = useMemo(() => (preview ? previewOrders : (data?.orders ?? [])), [data?.orders, preview]);
  const enquiries = preview ? previewEnquiries : (data?.enquiries ?? []);
  const activities = preview ? previewActivities : (data?.activities ?? []);
  const name = profile?.full_name || 'Ananya Rao';
  const territory = profile?.territory || 'West & South India';

  const pipelineValue = useMemo(
    () =>
      orders
        .filter((order) => order.status.toLowerCase() !== 'delivered')
        .reduce((sum, order) => sum + Number(order.amount.replace(/[^0-9]/g, '')), 0),
    [orders],
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={undefined}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Pressable accessibilityRole="button" onPress={onExit} style={styles.back} hitSlop={8}>
            <Icon name="chevronLeft" size={16} color={colors.primary} />
            <AppText variant="button" color={colors.primary}>
              Explore
            </AppText>
          </Pressable>
          <View style={styles.actions}>
            <IconButton
              icon={mode === 'dark' ? 'sun' : 'moon'}
              label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
              onPress={toggleMode}
            />
            <IconButton icon="notifications" label="Sales notifications" badge />
          </View>
        </View>

        <View style={styles.welcomeRow}>
          <View style={styles.flex}>
            <AppText variant="eyebrow" color={colors.primary}>
              Sales workspace
            </AppText>
            <AppText variant="title">Good afternoon, {name.split(' ')[0]}</AppText>
            <AppText variant="bodySmall" color={colors.textSecondary}>
              {territory} · {enquiries.filter((item) => item.status === 'new').length} new enquiries
            </AppText>
          </View>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <AppText variant="bodySmall" color={colors.primaryForeground} style={styles.bold}>
              {initials(name)}
            </AppText>
          </View>
        </View>
      </View>

      {preview ? (
        <View style={styles.previewBannerWrap}>
          <View style={[styles.previewBanner, { backgroundColor: colors.accentSoft }]}>
            <Icon name="info" size={18} color={colors.warning} />
            <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
              Preview data. Signed-in salespeople see only records assigned to them by Supabase RLS.
            </AppText>
          </View>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
          <AppText variant="caption" color={colors.textSecondary}>
            Loading your sales workspace…
          </AppText>
        </View>
      ) : null}

      {error ? (
        <View style={styles.previewBannerWrap}>
          <View style={[styles.previewBanner, { backgroundColor: colors.accentSoft }]}>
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

      <View style={styles.section}>
        <SectionHeading eyebrow="At a glance" title="Commercial pulse" />
        <View style={styles.metrics}>
          <MetricTile
            value={pipelineValue ? `₹${Math.round(pipelineValue / 100000)}L` : '₹0'}
            label="Active order value"
            note="Processing and in transit"
          />
          <MetricTile
            value={String(enquiries.filter((item) => item.status === 'new').length)}
            label="New enquiries"
            note="Waiting for first contact"
          />
          <MetricTile
            value={String(activities.filter((item) => !item.completed && !completed.includes(item.id)).length)}
            label="Actions due"
            note="Calls, proposals and reviews"
          />
          <MetricTile
            value={String(data?.customers.length ?? (preview ? 18 : 0))}
            label="Active accounts"
            note={territory}
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Your day" title="Priority follow-ups" />
        <Card>
          {activities.length ? (
            activities.map((activity, index) => {
              const isComplete = activity.completed || completed.includes(activity.id);
              return (
                <View key={activity.id}>
                  {index > 0 ? <Divider /> : null}
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isComplete }}
                    onPress={() =>
                      setCompleted((items) =>
                        items.includes(activity.id)
                          ? items.filter((id) => id !== activity.id)
                          : [...items, activity.id],
                      )
                    }
                    style={({ pressed }) => [styles.activityRow, { opacity: pressed ? 0.72 : 1 }]}>
                    <View
                      style={[
                        styles.check,
                        {
                          backgroundColor: isComplete ? colors.primary : colors.card,
                          borderColor: isComplete ? colors.primary : colors.border,
                        },
                      ]}>
                      {isComplete ? <Icon name="check" size={12} color={colors.primaryForeground} /> : null}
                    </View>
                    <View style={styles.flex}>
                      <AppText
                        variant="bodySmall"
                        color={isComplete ? colors.textSecondary : colors.text}
                        style={[styles.bold, isComplete && styles.strike]}>
                        {activity.title}
                      </AppText>
                      <AppText variant="caption" color={colors.textSecondary}>
                        {activity.kind} · {formatTime(activity.dueAt)}
                      </AppText>
                    </View>
                    <Icon name="chevronRight" size={16} color={colors.textSecondary} />
                  </Pressable>
                </View>
              );
            })
          ) : (
            <EmptyRow text="No follow-ups are due." />
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Pipeline" title="New customer enquiries" action="View all" />
        <View style={styles.stack}>
          {enquiries.length ? (
            enquiries.map((enquiry) => (
              <Card
                key={enquiry.id}
                onPress={() => Alert.alert(enquiry.name, `${enquiry.intent}\n${enquiry.region}`)}
                accessibilityLabel={`Open enquiry from ${enquiry.name}`}
                style={styles.enquiryCard}>
                <View style={[styles.rowIcon, { backgroundColor: colors.primarySoft }]}>
                  <Icon name="contact" size={19} color={colors.primary} />
                </View>
                <View style={styles.flex}>
                  <View style={styles.titleRow}>
                    <AppText variant="bodySmall" style={styles.bold} numberOfLines={1}>
                      {enquiry.name}
                    </AppText>
                    <Tag label={enquiry.status} tone={enquiry.status === 'new' ? 'accent' : 'neutral'} />
                  </View>
                  <AppText variant="caption" color={colors.textSecondary}>
                    {enquiry.company} · {enquiry.region}
                  </AppText>
                  <AppText variant="caption" color={colors.primary} numberOfLines={1}>
                    {enquiry.intent}
                  </AppText>
                </View>
                <Icon name="chevronRight" size={16} color={colors.textSecondary} />
              </Card>
            ))
          ) : (
            <Card>
              <EmptyRow text="No enquiries are assigned to you." />
            </Card>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading eyebrow="Fulfilment" title="Orders across your accounts" action="View all" />
        <Card>
          {orders.length ? (
            orders.map((order, index) => (
              <View key={order.id}>
                {index > 0 ? <Divider /> : null}
                <Pressable
                  onPress={() => Alert.alert(order.id, `${order.items}\n${order.amount}\n${order.status}`)}
                  style={({ pressed }) => [styles.orderRow, { opacity: pressed ? 0.72 : 1 }]}>
                  <View style={[styles.rowIcon, { backgroundColor: colors.backgroundElement }]}>
                    <Icon name="order" size={19} color={colors.primary} />
                  </View>
                  <View style={styles.flex}>
                    <View style={styles.titleRow}>
                      <AppText variant="bodySmall" style={styles.bold}>
                        {order.id}
                      </AppText>
                      <Tag
                        label={order.status}
                        tone={order.status.toLowerCase() === 'delivered' ? 'neutral' : 'success'}
                      />
                    </View>
                    <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
                      {order.items}
                    </AppText>
                    <AppText variant="caption" color={colors.textSecondary}>
                      {order.date} · {order.amount}
                    </AppText>
                  </View>
                  <Icon name="chevronRight" size={16} color={colors.textSecondary} />
                </Pressable>
              </View>
            ))
          ) : (
            <EmptyRow text="No assigned orders yet." />
          )}
        </Card>
      </View>

      <View style={styles.footer}>
        {!preview ? <Button label="Refresh workspace" variant="secondary" onPress={onRefresh} /> : null}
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

function MetricTile({ value, label, note }: { value: string; label: string; note: string }) {
  const { colors } = useOptimaTheme();
  return (
    <Card style={styles.metricCard}>
      <AppText variant="metric" color={colors.primary}>
        {value}
      </AppText>
      <AppText variant="bodySmall" style={styles.bold}>
        {label}
      </AppText>
      <AppText variant="caption" color={colors.textSecondary}>
        {note}
      </AppText>
    </Card>
  );
}

function EmptyRow({ text }: { text: string }) {
  const { colors } = useOptimaTheme();
  return (
    <View style={styles.emptyRow}>
      <Icon name="checkCircle" size={19} color={colors.primary} />
      <AppText variant="bodySmall" color={colors.textSecondary}>
        {text}
      </AppText>
    </View>
  );
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

const styles = StyleSheet.create({
  content: { paddingBottom: Spacing.seven },
  header: { paddingHorizontal: Spacing.five, paddingTop: Spacing.two, gap: Spacing.five },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4 },
  actions: { flexDirection: 'row', gap: Spacing.two },
  welcomeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  section: { paddingHorizontal: Spacing.five, paddingTop: Spacing.seven, gap: Spacing.three },
  previewBannerWrap: { paddingHorizontal: Spacing.five, paddingTop: Spacing.five },
  previewBanner: { borderRadius: Radius.lg, padding: Spacing.four, flexDirection: 'row', gap: Spacing.three },
  loading: { minHeight: 80, alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  metricCard: { flexBasis: '47%', flexGrow: 1, minHeight: 132, padding: Spacing.four, gap: Spacing.two },
  activityRow: { minHeight: 78, padding: Spacing.four, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  strike: { textDecorationLine: 'line-through' },
  stack: { gap: Spacing.three },
  enquiryCard: { minHeight: 92, padding: Spacing.three, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  orderRow: { minHeight: 92, padding: Spacing.three, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  rowIcon: { width: 42, height: 42, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  emptyRow: { minHeight: 76, padding: Spacing.four, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.three },
  footer: { paddingHorizontal: Spacing.five, paddingTop: Spacing.seven, gap: Spacing.two },
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
});

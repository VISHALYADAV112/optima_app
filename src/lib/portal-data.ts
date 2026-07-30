import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types/database';

export type PortalOrder = {
  id: string;
  date: string;
  items: string;
  amount: string;
  status: string;
  expectedDelivery?: string;
  shippingFrom?: string;
  shippingTo?: string;
  vehicle?: string;
  customerId?: string;
};

export type PortalDocument = {
  id: string;
  title: string;
  meta: string;
  storagePath: string;
};

export type SalesEnquiry = {
  id: string;
  name: string;
  company: string;
  intent: string;
  region: string;
  status: string;
  createdAt: string;
};

export type SalesActivity = {
  id: string;
  title: string;
  kind: string;
  dueAt: string;
  completed: boolean;
};

export type CustomerPortalData = {
  orders: PortalOrder[];
  documents: PortalDocument[];
};

export type SalesPortalData = {
  orders: PortalOrder[];
  enquiries: SalesEnquiry[];
  activities: SalesActivity[];
  customers: Profile[];
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(
    new Date(value),
  );

const formatMoney = (value: number, currency: string) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);

export async function loadCustomerPortal(userId: string): Promise<CustomerPortalData> {
  if (!supabase) return { orders: [], documents: [] };

  const [ordersResult, documentsResult] = await Promise.all([
    supabase
      .from('orders')
      .select('*')
      .eq('customer_id', userId)
      .order('ordered_at', { ascending: false })
      .limit(20),
    supabase
      .from('documents')
      .select('*')
      .eq('customer_id', userId)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  if (ordersResult.error) throw ordersResult.error;
  if (documentsResult.error) throw documentsResult.error;

  const orderIds = ordersResult.data.map((order) => order.id);
  const itemsResult = orderIds.length
    ? await supabase.from('order_items').select('*').in('order_id', orderIds)
    : { data: [], error: null };

  if (itemsResult.error) throw itemsResult.error;

  const orders = ordersResult.data.map<PortalOrder>((order) => {
    const lineItems = itemsResult.data.filter((item) => item.order_id === order.id);
    const summary = lineItems.length
      ? lineItems.map((item) => `${item.product_name} · ${item.quantity.toLocaleString('en-IN')} ${item.unit}`).join(', ')
      : 'Order details pending';

    return {
      id: order.order_number,
      date: formatDate(order.ordered_at),
      items: summary,
      amount: formatMoney(order.total_amount, order.currency),
      status: order.status,
      expectedDelivery: order.expected_delivery_date ?? undefined,
      shippingFrom: order.shipping_from ?? undefined,
      shippingTo: order.shipping_to ?? undefined,
      vehicle: order.vehicle_number ?? undefined,
      customerId: order.customer_id,
    };
  });

  return {
    orders,
    documents: documentsResult.data.map((document) => ({
      id: document.id,
      title: document.title,
      meta: document.meta ?? document.kind,
      storagePath: document.storage_path,
    })),
  };
}

export async function loadSalesPortal(userId: string): Promise<SalesPortalData> {
  if (!supabase) return { orders: [], enquiries: [], activities: [], customers: [] };

  const [ordersResult, enquiriesResult, activitiesResult] = await Promise.all([
    supabase
      .from('orders')
      .select('*')
      .eq('assigned_salesperson_id', userId)
      .order('ordered_at', { ascending: false })
      .limit(30),
    supabase
      .from('enquiries')
      .select('*')
      .eq('assigned_salesperson_id', userId)
      .order('created_at', { ascending: false })
      .limit(30),
    supabase
      .from('sales_activities')
      .select('*')
      .eq('salesperson_id', userId)
      .order('due_at', { ascending: true })
      .limit(30),
  ]);

  if (ordersResult.error) throw ordersResult.error;
  if (enquiriesResult.error) throw enquiriesResult.error;
  if (activitiesResult.error) throw activitiesResult.error;

  const customerIds = Array.from(
    new Set(
      [
        ...ordersResult.data.map((order) => order.customer_id),
        ...enquiriesResult.data.map((enquiry) => enquiry.customer_id),
        ...activitiesResult.data.map((activity) => activity.customer_id),
      ].filter((id): id is string => Boolean(id)),
    ),
  );

  const customersResult = customerIds.length
    ? await supabase.from('profiles').select('*').in('id', customerIds)
    : { data: [], error: null };

  if (customersResult.error) throw customersResult.error;

  const customerMap = new Map(customersResult.data.map((profile) => [profile.id, profile]));

  return {
    orders: ordersResult.data.map((order) => ({
      id: order.order_number,
      date: formatDate(order.ordered_at),
      items: customerMap.get(order.customer_id)?.company_name ?? 'Customer account',
      amount: formatMoney(order.total_amount, order.currency),
      status: order.status,
      expectedDelivery: order.expected_delivery_date ?? undefined,
      shippingFrom: order.shipping_from ?? undefined,
      shippingTo: order.shipping_to ?? undefined,
      vehicle: order.vehicle_number ?? undefined,
      customerId: order.customer_id,
    })),
    enquiries: enquiriesResult.data.map((enquiry) => ({
      id: enquiry.id,
      name: enquiry.contact_name,
      company: customerMap.get(enquiry.customer_id ?? '')?.company_name ?? 'New prospect',
      intent: enquiry.intent,
      region: enquiry.region ?? 'Region not set',
      status: enquiry.status,
      createdAt: enquiry.created_at,
    })),
    activities: activitiesResult.data.map((activity) => ({
      id: activity.id,
      title: activity.title,
      kind: activity.kind,
      dueAt: activity.due_at,
      completed: Boolean(activity.completed_at),
    })),
    customers: customersResult.data,
  };
}

export async function createEnquiry(input: {
  customerId?: string;
  intent: string;
  productId?: string;
  birdTypes: string[];
  flockSize?: string;
  region?: string;
  contactName: string;
  phone: string;
  email?: string;
  message?: string;
  callbackRequested: boolean;
}) {
  const localReference = String(Math.floor(10000 + Math.random() * 90000));
  if (!supabase) return { id: localReference };

  const values = {
    customer_id: input.customerId ?? null,
    assigned_salesperson_id: null,
    intent: input.intent,
    product_id: input.productId ?? null,
    bird_types: input.birdTypes,
    flock_size: input.flockSize ?? null,
    region: input.region ?? null,
    contact_name: input.contactName,
    phone: input.phone,
    email: input.email || null,
    message: input.message || null,
    callback_requested: input.callbackRequested,
    status: 'new',
  };

  if (!input.customerId) {
    const { error } = await supabase.from('enquiries').insert(values);
    if (error) throw error;
    return { id: localReference };
  }

  const { data, error } = await supabase
    .from('enquiries')
    .insert(values)
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

export async function signedDocumentUrl(storagePath: string) {
  if (!supabase) return null;
  const { data, error } = await supabase.storage
    .from('customer-documents')
    .createSignedUrl(storagePath, 60 * 10);
  if (error) throw error;
  return data.signedUrl;
}

export function readOrderId(metadata) {
  const raw = metadata?.order_id ?? metadata?.orderId;
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  if (raw && typeof raw.value === 'string' && raw.value.trim()) return raw.value.trim();
  return '';
}

export function readTrackerToken(value) {
  if (typeof value === 'string' && value.startsWith('track_')) return value;
  if (value && typeof value.token === 'string' && value.token.startsWith('track_')) {
    return value.token;
  }
  return '';
}

function isMissingColumn(error) {
  const message = `${error?.message || ''} ${error?.details || ''} ${error?.hint || ''}`.toLowerCase();
  return (
    error?.code === '42703' ||
    error?.code === 'PGRST204' ||
    (message.includes('column') &&
      (message.includes('does not exist') ||
        message.includes('not found') ||
        message.includes('schema cache')))
  );
}

export function paidAmountMatches(payment, expectedPkr) {
  const totals = payment?.purchaseTotals || payment?.purchase_totals || {};
  const amounts = [totals.quote_amount, totals.base_amount, payment?.amount].filter(
    (amount) => amount !== undefined && amount !== null,
  );
  if (!amounts.length || !Number.isFinite(expectedPkr)) return null;

  return amounts.some((amount) => {
    const value = Number(amount?.amount ?? amount);
    const currency = amount?.currency || payment?.currency;
    if (currency && currency !== 'PKR') return false;
    return (
      Number.isFinite(value) &&
      (Math.abs(value - expectedPkr) < 0.01 ||
        Math.abs(value - expectedPkr * 100) < 0.5)
    );
  });
}

// SafePay's reporter sometimes nests the tracker and sometimes returns it flat.
export function normalizeReporterPayment(payload) {
  const data = payload?.data ?? payload;
  if (!data || typeof data !== 'object') return null;

  const nested = data.tracker && typeof data.tracker === 'object' ? data.tracker : null;
  const token =
    readTrackerToken(nested) ||
    readTrackerToken(data) ||
    (typeof data.tracker === 'string' ? readTrackerToken(data.tracker) : '');
  if (!token) return null;

  const source = nested || data;
  return {
    token,
    state: source.state || data.state || '',
    purchaseTotals: source.purchase_totals || data.purchase_totals,
    metadata: source.metadata || data.metadata,
    currency: source.currency || data.currency,
    amount: source.amount ?? data.amount,
  };
}

const ORDER_COLUMNS = 'id, user_id, order_code, total_price, status';

export async function readOrderTrackers(supabase, orderId, userId) {
  const trackers = {};
  for (const column of ['payment_tracker', 'payment_trackers']) {
    let query = supabase.from('orders').select(column).eq('id', orderId);
    if (userId) query = query.eq('user_id', userId);
    const { data, error } = await query.maybeSingle();
    if (error) {
      if (isMissingColumn(error)) continue;
      throw error;
    }
    if (data) trackers[column] = data[column];
  }
  return trackers;
}

export async function findOrderForPayment(supabase, { orderId, tracker, userId }) {
  const load = async (build) => {
    const { data, error } = await build(
      supabase.from('orders').select(ORDER_COLUMNS),
    ).maybeSingle();
    if (error) {
      if (isMissingColumn(error)) return null;
      throw error;
    }
    if (!data) return null;

    return {
      ...data,
      ...(await readOrderTrackers(supabase, data.id, userId)),
    };
  };

  const withUser = (query) => (userId ? query.eq('user_id', userId) : query);

  if (orderId) {
    const byId = await load((query) => withUser(query.eq('id', orderId)));
    if (byId) return byId;
    const byCode = await load((query) => withUser(query.eq('order_code', orderId)));
    if (byCode) return byCode;
  }

  if (!tracker) return null;

  const byTracker = await load((query) =>
    withUser(query.eq('payment_tracker', tracker)),
  );
  if (byTracker) return byTracker;

  return load((query) => withUser(query.contains('payment_trackers', [tracker])));
}

export async function markOrderPaid(supabase, order) {
  const { data: updated, error } = await supabase
    .from('orders')
    .update({ status: 'Paid' })
    .eq('id', order.id)
    .eq('status', 'Pending Payment')
    .select('id')
    .maybeSingle();
  if (error) throw error;

  return updated;
}

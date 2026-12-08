import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

const SAFEPAY_ENVIRONMENTS = {
  sandbox: 'https://sandbox.api.getsafepay.com',
  production: 'https://api.getsafepay.com',
};

function paymentAmountMatches(paymentData, expectedPkr) {
  const purchaseTotals = paymentData?.tracker?.purchase_totals;
  const amounts = [
    purchaseTotals?.quote_amount,
    purchaseTotals?.base_amount,
  ].filter(Boolean);

  return amounts.some((amount) => {
    const value = Number(amount.amount);
    return (
      amount.currency === 'PKR' &&
      Number.isFinite(value) &&
      (Math.abs(value - expectedPkr) < 0.01 ||
        Math.round(value) === Math.round(expectedPkr * 100))
    );
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authorization = req.headers.authorization || '';
  const accessToken = authorization.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : '';
  const { orderId, tracker: requestedTracker } = req.body || {};
  if (!accessToken) {
    return res.status(401).json({ error: 'Sign in to verify payment.' });
  }
  if (!orderId) {
    return res.status(400).json({ error: 'Order is required.' });
  }

  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const safepaySecret = process.env.SAFEPAY_SECRET_KEY;
  const safepayEnv =
    process.env.SAFEPAY_ENV === 'production' ? 'production' : 'sandbox';
  const safepayApi = SAFEPAY_ENVIRONMENTS[safepayEnv];

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey || !safepaySecret) {
    console.error('Payment verification is missing required environment configuration.');
    return res.status(500).json({ error: 'Payment verification is not configured.' });
  }

  try {
    const userSupabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const {
      data: { user },
      error: authError,
    } = await userSupabase.auth.getUser(accessToken);

    if (authError || !user) {
      return res.status(401).json({ error: 'Your sign-in session is invalid.' });
    }

    const { data: order, error: orderError } = await userSupabase
      .from('orders')
      .select('id, user_id, total_price, status, payment_trackers')
      .eq('user_id', user.id)
      .eq('id', orderId)
      .maybeSingle();
    if (orderError) throw orderError;
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    if (order.status === 'Paid' || order.status === 'Confirmed') {
      return res.status(200).json({ status: order.status });
    }
    if (order.status !== 'Pending Payment') {
      return res.status(409).json({ error: 'Order is not awaiting payment.' });
    }

    const savedTrackers = Array.isArray(order.payment_trackers)
      ? order.payment_trackers
      : [];
    if (savedTrackers.length === 0) {
      return res.status(409).json({ error: 'No payment was started for this order.' });
    }
    if (requestedTracker && !savedTrackers.includes(requestedTracker)) {
      return res.status(409).json({ error: 'Payment does not belong to this order.' });
    }
    const candidates = [
      ...new Set([
        ...(requestedTracker ? [requestedTracker] : []),
        ...[...savedTrackers].reverse(),
      ]),
    ].slice(0, 5);

    let paidTracker = '';
    let amountMismatch = false;
    let successfulLookups = 0;
    let lastLookupStatus = 0;
    let lastGatewayMessage = '';

    for (const tracker of candidates) {
      const paymentResponse = await fetch(
        `${safepayApi}/reporter/api/v1/payments/${encodeURIComponent(tracker)}`,
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-SFPY-MERCHANT-SECRET': safepaySecret,
          },
        },
      );
      const paymentResult = await paymentResponse.json().catch(() => null);

      if (!paymentResponse.ok) {
        lastLookupStatus = paymentResponse.status;
        const gatewayMessage =
          paymentResult?.status?.message || paymentResult?.message;
        lastGatewayMessage =
          typeof gatewayMessage === 'string'
            ? gatewayMessage.replace(/[\r\n]/g, ' ').slice(0, 180)
            : '';
        console.error(
          'SafePay payment status lookup failed with HTTP status:',
          paymentResponse.status,
          lastGatewayMessage || 'No gateway message.',
        );
        continue;
      }
      if (!paymentResult?.data?.tracker) {
        console.error(
          'SafePay payment status response had an unexpected shape. Data keys:',
          Object.keys(paymentResult?.data || {}),
        );
        continue;
      }

      successfulLookups += 1;
      const paymentData = paymentResult.data;
      if (paymentData.tracker.token !== tracker) continue;
      if (paymentData.tracker.state !== 'TRACKER_ENDED') continue;
      if (!paymentAmountMatches(paymentData, Number(order.total_price))) {
        console.error('SafePay payment verification amount mismatch:', order.id);
        amountMismatch = true;
        continue;
      }

      paidTracker = tracker;
      break;
    }

    if (!paidTracker) {
      if (amountMismatch) {
        return res
          .status(409)
          .json({ error: 'SafePay payment amount does not match this order.' });
      }
      if (successfulLookups === 0) {
        return res.status(502).json({
          error: `SafePay status lookup failed${lastLookupStatus ? ` (HTTP ${lastLookupStatus})` : ''}${lastGatewayMessage ? `: ${lastGatewayMessage}` : ''}. Check that SAFEPAY_ENV and SAFEPAY_SECRET_KEY belong to the same SafePay environment.`,
        });
      }
      return res.status(200).json({ status: 'Pending Payment' });
    }

    const adminSupabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: updatedOrder, error: updateError } = await adminSupabase
      .from('orders')
      .update({ status: 'Paid' })
      .eq('id', order.id)
      .eq('user_id', user.id)
      .eq('status', 'Pending Payment')
      .select('id')
      .maybeSingle();

    if (updateError) throw updateError;
    if (!updatedOrder) {
      const { data: latestOrder, error: latestOrderError } = await userSupabase
        .from('orders')
        .select('status')
        .eq('id', order.id)
        .maybeSingle();
      if (latestOrderError) throw latestOrderError;
      if (latestOrder?.status !== 'Paid') {
        throw new Error('Order status was not updated after payment verification.');
      }
    }

    return res.status(200).json({ status: 'Paid' });
  } catch (error) {
    console.error('Unable to verify SafePay payment:', error);
    return res.status(500).json({ error: 'Unable to verify payment status.' });
  }
}

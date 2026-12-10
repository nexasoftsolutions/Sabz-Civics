import process from 'node:process';
import { createClient } from '@supabase/supabase-js';
import {
  findOrderForPayment,
  markOrderPaid,
  normalizeReporterPayment,
  paidAmountMatches,
  readOrderId,
} from './payment-match.js';
import { sendOrderConfirmationEmail } from '../server/orderConfirmationEmail.js';

const SAFEPAY_ENVIRONMENTS = {
  sandbox: 'https://sandbox.api.getsafepay.com',
  production: 'https://api.getsafepay.com',
};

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
  if (!orderId && !requestedTracker) {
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

    const adminSupabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    let order = await findOrderForPayment(userSupabase, {
      orderId,
      tracker: requestedTracker,
      userId: user.id,
    });
    let preloadedTracker = '';
    let preloadedPayment = null;
    if (!order && requestedTracker) {
      const response = await fetch(
        `${safepayApi}/reporter/api/v1/payments/${encodeURIComponent(requestedTracker)}`,
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-SFPY-MERCHANT-SECRET': safepaySecret,
          },
        },
      );
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        console.error(
          'SafePay payment status lookup failed with HTTP status:',
          response.status,
          result?.status?.message || result?.message || 'No gateway message.',
        );
        return res.status(502).json({
          error: `SafePay status lookup failed (HTTP ${response.status}).`,
        });
      }

      preloadedPayment = normalizeReporterPayment(result);
      if (!preloadedPayment || preloadedPayment.token !== requestedTracker) {
        return res.status(502).json({
          error: 'SafePay returned an unexpected payment status response.',
        });
      }
      const metadataOrderId = readOrderId(preloadedPayment.metadata);
      if (!metadataOrderId) {
        return res.status(404).json({
          error: 'Could not match this SafePay payment to an order.',
        });
      }

      order = await findOrderForPayment(userSupabase, {
        orderId: metadataOrderId,
        userId: user.id,
      });
      if (!order) return res.status(404).json({ error: 'Order not found.' });
      preloadedTracker = requestedTracker;
    }
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    if (order.status === 'Paid' || order.status === 'Confirmed') {
      if (order.status === 'Paid') {
        await sendOrderConfirmationEmail(adminSupabase, order.id);
      }
      return res.status(200).json({ status: order.status });
    }
    if (order.status !== 'Pending Payment') {
      return res.status(409).json({ error: 'Order is not awaiting payment.' });
    }

    const savedTrackers = Array.isArray(order.payment_trackers)
      ? order.payment_trackers
      : [];
    const knownTrackers = new Set(savedTrackers);
    if (order.payment_tracker) knownTrackers.add(order.payment_tracker);
    const candidates = [
      ...new Set([
        ...(requestedTracker ? [requestedTracker] : []),
        ...[...savedTrackers].reverse(),
        ...(order.payment_tracker ? [order.payment_tracker] : []),
      ]),
    ]
      .filter(Boolean)
      .slice(0, 5);
    if (candidates.length === 0) {
      return res.status(409).json({ error: 'No payment was started for this order.' });
    }

    let paidTracker = '';
    let amountMismatch = false;
    let successfulLookups = 0;
    let lastLookupStatus = 0;
    let lastGatewayMessage = '';

    for (const tracker of candidates) {
      let payment =
        tracker === preloadedTracker ? preloadedPayment : null;
      if (!payment) {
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

        payment = normalizeReporterPayment(paymentResult);
      }
      if (!payment) {
        console.error('SafePay payment status response was missing a tracker:', tracker);
        continue;
      }

      successfulLookups += 1;
      if (payment.token !== tracker) continue;
      if (payment.state !== 'TRACKER_ENDED') continue;
      const metadataOrderId = readOrderId(payment.metadata);
      const linkedToOrder =
        knownTrackers.has(tracker) ||
        metadataOrderId === order.id ||
        metadataOrderId === order.order_code;
      if (!linkedToOrder) continue;
      const amountMatches = paidAmountMatches(payment, Number(order.total_price));
      if (amountMatches !== true) {
        if (amountMatches === false) {
          console.error('SafePay payment verification amount mismatch:', order.id);
          amountMismatch = true;
        }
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

    const updatedOrder = await markOrderPaid(adminSupabase, order);
    if (!updatedOrder) {
      const latestOrder = await findOrderForPayment(userSupabase, {
        orderId: order.id,
        userId: user.id,
      });
      if (latestOrder?.status !== 'Paid') {
        throw new Error('Order status was not updated after payment verification.');
      }
    }

    await sendOrderConfirmationEmail(adminSupabase, order.id);
    return res.status(200).json({ status: 'Paid' });
  } catch (error) {
    console.error('Unable to verify SafePay payment:', error);
    return res.status(500).json({ error: 'Unable to verify payment status.' });
  }
}

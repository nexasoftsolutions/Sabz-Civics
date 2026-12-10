import { Buffer } from 'node:buffer';
import crypto from 'node:crypto';
import process from 'node:process';
import { createClient } from '@supabase/supabase-js';
import {
  findOrderForPayment,
  markOrderPaid,
  paidAmountMatches,
  readOrderId,
  readTrackerToken,
} from './payment-match.js';
import { sendOrderConfirmationEmail } from '../server/orderConfirmationEmail.js';

export const config = { api: { bodyParser: false } };

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

function signatureMatches(signature, secret, rawBody) {
  if (typeof signature !== 'string' || !/^[a-f\d]{128}$/i.test(signature)) {
    return false;
  }

  const given = Buffer.from(signature, 'hex');
  const expected = crypto.createHmac('sha512', secret).update(rawBody).digest();
  return crypto.timingSafeEqual(expected, given);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const webhookSecret = process.env.SAFEPAY_WEBHOOK_SECRET;

  if (!supabaseUrl || !serviceRoleKey || !webhookSecret) {
    console.error('Webhook is missing required environment configuration.');
    return res.status(500).json({ error: 'Webhook is not configured.' });
  }

  let raw = await readRawBody(req);
  if (raw.length === 0 && req.body) {
    raw = Buffer.from(
      typeof req.body === 'string' ? req.body : JSON.stringify(req.body),
    );
  }

  let event;
  try {
    event = JSON.parse(raw.toString('utf8'));
  } catch {
    return res.status(400).json({ error: 'Invalid JSON.' });
  }

  const data = event?.data ?? event;
  const signature = req.headers['x-sfpy-signature'];

  if (!signatureMatches(signature, webhookSecret, raw)) {
    console.error('SafePay webhook rejected: signature mismatch.');
    return res.status(403).json({ error: 'Invalid signature.' });
  }

  console.log('SafePay webhook received:', {
    type: event?.type,
    state: data?.state,
    metadata: data?.metadata,
    amount: data?.amount,
    currency: data?.currency,
    keys: Object.keys(data || {}),
  });

  // SafePay marks captured payments with payment.succeeded. The state may be
  // on the event or on a nested tracker, and metadata.order_id may be a string
  // or { value }.
  const eventType = String(event?.type || '').toLowerCase();
  const tracker =
    readTrackerToken(data?.tracker) ||
    (typeof data?.tracker === 'string' ? readTrackerToken(data.tracker) : '');
  const state =
    data?.state ||
    (data?.tracker && typeof data.tracker === 'object' ? data.tracker.state : '');
  if (eventType !== 'payment.succeeded') {
    return res.status(200).json({ received: true });
  }
  if (state !== 'TRACKER_ENDED') {
    console.error('SafePay payment.succeeded event is missing TRACKER_ENDED state.');
    return res.status(400).json({ error: 'Payment event is not in a completed state.' });
  }

  const orderId =
    readOrderId(data?.metadata) ||
    readOrderId(data?.tracker && typeof data.tracker === 'object' ? data.tracker.metadata : undefined);
  if (!orderId && !tracker) {
    console.error('SafePay payment.succeeded event has no order id or tracker.');
    return res.status(400).json({ error: 'Payment event has no order identifier.' });
  }

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const order = await findOrderForPayment(supabase, { orderId, tracker });
    if (!order) {
      console.error('SafePay webhook: order not found for payment event.', {
        orderId,
        tracker,
      });
      return res.status(500).json({ error: 'Order not found; retry webhook delivery.' });
    }
    const metadataOrderId =
      readOrderId(data?.metadata) ||
      readOrderId(
        data?.tracker && typeof data.tracker === 'object'
          ? data.tracker.metadata
          : undefined,
      );
    const orderIdentifiers = [order.id, order.order_code].filter(Boolean);
    const savedTrackers = new Set(
      Array.isArray(order.payment_trackers) ? order.payment_trackers : [],
    );
    if (order.payment_tracker) savedTrackers.add(order.payment_tracker);
    if (
      (metadataOrderId && !orderIdentifiers.includes(metadataOrderId)) ||
      (!metadataOrderId && (!tracker || !savedTrackers.has(tracker)))
    ) {
      console.error('SafePay webhook payment does not match the selected order.', {
        orderId: order.id,
        metadataOrderId: metadataOrderId || null,
        tracker: tracker || null,
      });
      return res.status(400).json({ error: 'Payment does not match this order.' });
    }
    if (!['Pending Payment', 'Paid'].includes(order.status)) {
      console.log('SafePay webhook: order is not pending, status =', order.status);
      return res.status(200).json({ received: true });
    }

    // Safety check: the paid amount must match the order. SafePay may report
    // it in rupees or in paisa, so accept either.
    const amountMatches = paidAmountMatches(data, Number(order.total_price));
    if (amountMatches !== true) {
      console.error('SafePay webhook amount mismatch:', {
        orderId: order.id,
        amount: data?.amount,
        expected: order.total_price,
      });
      return res.status(400).json({ error: 'Payment amount does not match order.' });
    }

    const currency =
      data.currency ??
      (typeof data.amount === 'object' ? data.amount?.currency : undefined);
    if (currency !== 'PKR') {
      console.error('SafePay webhook currency mismatch:', currency);
      return res.status(400).json({ error: 'Payment currency does not match order.' });
    }

    if (order.status === 'Pending Payment') {
      const updatedOrder = await markOrderPaid(supabase, order);
      if (!updatedOrder) {
        const currentOrder = await findOrderForPayment(supabase, { orderId: order.id });
        if (currentOrder?.status !== 'Paid') {
          throw new Error('Order status was not updated after payment confirmation.');
        }
      }
    }

    await sendOrderConfirmationEmail(supabase, order.id);
    console.log('SafePay webhook: order marked Paid:', order.id);
    return res.status(200).json({ received: true });
  } catch (error) {
    // A non-2xx response makes SafePay retry the delivery.
    console.error('SafePay webhook could not finish payment processing:', error);
    return res.status(500).json({ error: 'Could not finish payment confirmation.' });
  }
}
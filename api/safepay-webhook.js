import { Buffer } from 'node:buffer';
import crypto from 'node:crypto';
import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

// We need the raw request body to verify SafePay's signature.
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

  // SafePay marks captured payments with payment.succeeded and TRACKER_ENDED.
  if (event?.type !== 'payment.succeeded' || data?.state !== 'TRACKER_ENDED') {
    return res.status(200).json({ received: true });
  }

  const orderId = data?.metadata?.order_id;
  if (!orderId) {
    console.error('SafePay payment.succeeded event is missing its order identifier.');
    return res.status(400).json({ error: 'Payment event has no order identifier.' });
  }

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, total_price, status')
      .eq('id', orderId)
      .maybeSingle();

    if (orderError) throw orderError;
    if (!order) {
      console.error('SafePay webhook: order not found for payment event.', {
        orderId,
      });
      return res.status(500).json({ error: 'Order not found; retry webhook delivery.' });
    }
    // Already processed (SafePay can deliver the same event more than once).
    if (order.status !== 'Pending Payment') {
      console.log('SafePay webhook: order is not pending, status =', order.status);
      return res.status(200).json({ received: true });
    }

    // Safety check: the paid amount must match the order. SafePay may report
    // it in rupees or in paisa, so accept either. The payload shape differs
    // between versions, so a missing amount or currency is logged, not rejected
    // (the signature already proves the event came from SafePay).
    const rawAmount =
      typeof data.amount === 'object' ? data.amount?.amount : data.amount;
    const paidAmount = Number(rawAmount);
    const expected = Number(order.total_price);
    if (Number.isFinite(paidAmount)) {
      const matches =
        Math.abs(paidAmount - expected) < 0.01 ||
        Math.abs(paidAmount - expected * 100) < 0.5;
      if (!matches) {
        console.error('SafePay webhook amount mismatch:', {
          orderId: order.id,
          paidAmount,
          expected,
        });
        return res.status(400).json({ error: 'Payment amount does not match order.' });
      }
    } else {
      console.warn('SafePay webhook: no readable amount in payload for order', order.id);
    }

    const currency =
      data.currency ??
      (typeof data.amount === 'object' ? data.amount?.currency : undefined);
    if (currency && currency !== 'PKR') {
      console.error('SafePay webhook currency mismatch:', currency);
      return res.status(400).json({ error: 'Payment currency does not match order.' });
    }

    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update({ status: 'Paid' })
      .eq('id', order.id)
      .eq('status', 'Pending Payment')
      .select('id')
      .maybeSingle();

    if (updateError) throw updateError;
    if (!updatedOrder) {
      const { data: currentOrder, error: currentOrderError } = await supabase
        .from('orders')
        .select('status')
        .eq('id', order.id)
        .maybeSingle();
      if (currentOrderError) throw currentOrderError;
      if (currentOrder?.status !== 'Paid') {
        throw new Error('Order status was not updated after payment confirmation.');
      }
    }

    console.log('SafePay webhook: order marked Paid:', order.id);
    return res.status(200).json({ received: true });
  } catch (error) {
    // A non-2xx response makes SafePay retry the delivery.
    console.error('SafePay webhook could not update the order:', error);
    return res.status(500).json({ error: 'Could not update the order.' });
  }
}
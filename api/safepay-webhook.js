import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

// We need the raw request body to verify SafePay's signature.
export const config = { api: { bodyParser: false } };

const PAID_STATES = new Set(['TRACKER_ENDED', 'PAID']);

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

// SafePay signs webhooks with HMAC-SHA512 (hex) in the X-SFPY-SIGNATURE header.
// Their docs are ambiguous about exactly what is signed (raw body, whole payload
// or only `data`), so we accept any of the three. All of them need the secret.
function signatureMatches(signature, secret, candidates) {
  const given = Buffer.from(String(signature).trim().toLowerCase(), 'hex');
  return candidates.some((candidate) => {
    const expected = crypto.createHmac('sha512', secret).update(candidate).digest();
    return expected.length === given.length && crypto.timingSafeEqual(expected, given);
  });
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
  const candidates = [raw, JSON.stringify(event), JSON.stringify(data)];

  if (!signature || !signatureMatches(signature, webhookSecret, candidates)) {
    console.error('SafePay webhook rejected: signature mismatch.');
    return res.status(403).json({ error: 'Invalid signature.' });
  }

  // Ignore anything that is not a successful payment.
  if (!PAID_STATES.has(data?.state)) {
    return res.status(200).json({ received: true });
  }

  const orderId = data?.metadata?.order_id;
  if (!orderId) {
    console.error('SafePay webhook has no metadata.order_id.');
    return res.status(200).json({ received: true });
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
      console.error('SafePay webhook: order not found:', orderId);
      return res.status(200).json({ received: true });
    }
    // Already processed (SafePay can deliver the same event more than once).
    if (order.status !== 'Pending Payment') {
      return res.status(200).json({ received: true });
    }

    // Safety check: the paid amount must match the order. SafePay may report
    // it in rupees or in paisa, so accept either.
    const rawAmount =
      typeof data.amount === 'object' ? data.amount?.amount : data.amount;
    const paidAmount = Number(rawAmount);
    const expected = Number(order.total_price);
    if (Number.isFinite(paidAmount)) {
      const matches =
        Math.abs(paidAmount - expected) < 0.01 ||
        Math.abs(paidAmount - expected * 100) < 0.5;
      if (!matches) {
        console.error('SafePay webhook amount mismatch:', { orderId, paidAmount, expected });
        return res.status(200).json({ received: true });
      }
    }
    if (data.currency && data.currency !== 'PKR') {
      console.error('SafePay webhook currency mismatch:', data.currency);
      return res.status(200).json({ received: true });
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update({ status: 'Paid' })
      .eq('id', orderId)
      .eq('status', 'Pending Payment');

    if (updateError) throw updateError;

    return res.status(200).json({ received: true });
  } catch (error) {
    // A non-2xx response makes SafePay retry the delivery.
    console.error('SafePay webhook could not update the order:', error);
    return res.status(500).json({ error: 'Could not update the order.' });
  }
}
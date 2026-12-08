import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

const paymentMethods = new Set(['card', 'jazzcash', 'easypaisa']);

const SAFEPAY_ENVIRONMENTS = {
  sandbox: {
    api: 'https://sandbox.api.getsafepay.com',
    checkout: 'https://sandbox.api.getsafepay.com/embedded/',
  },
  production: {
    api: 'https://api.getsafepay.com',
    checkout: 'https://getsafepay.com/embedded/',
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authorization = req.headers.authorization || '';
  const accessToken = authorization.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : '';
  const { orderId, amount: requestedAmount, method, routeId } = req.body || {};

  if (!accessToken) {
    return res.status(401).json({ error: 'Sign in to start payment.' });
  }
  if (!orderId || !paymentMethods.has(method)) {
    return res.status(400).json({ error: 'Invalid order or payment method.' });
  }
  if (!/^[\w-]+$/.test(routeId || '')) {
    return res.status(400).json({ error: 'Invalid return route.' });
  }

  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const safepaySecret = process.env.SAFEPAY_SECRET_KEY;
  const safepayApiKey = process.env.SAFEPAY_API_KEY;
  const safepayEnv =
    process.env.SAFEPAY_ENV === 'production' ? 'production' : 'sandbox';
  const safepay = SAFEPAY_ENVIRONMENTS[safepayEnv];

  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    !serviceRoleKey ||
    !safepaySecret ||
    !safepayApiKey
  ) {
    console.error('Payment endpoint is missing required environment configuration.');
    return res.status(500).json({ error: 'Payment service is not configured.' });
  }

  const appBaseUrl =
    process.env.APP_BASE_URL ||
    (safepayEnv === 'sandbox' && process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : '');
  if (!appBaseUrl) {
    return res.status(500).json({ error: 'Payment return URL is not configured.' });
  }

  let appUrl;
  try {
    appUrl = new URL(appBaseUrl);
  } catch {
    return res.status(500).json({ error: 'Payment return URL is invalid.' });
  }
  if (appUrl.protocol !== 'https:') {
    return res.status(500).json({ error: 'Payment return URL must use HTTPS.' });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return res.status(401).json({ error: 'Your sign-in session is invalid.' });
    }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, user_id, phone, total_price, status')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .single();

    if (orderError || !order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (order.status !== 'Pending Payment') {
      return res.status(409).json({ error: 'Order is not awaiting payment.' });
    }

    const amountPkr = Number(order.total_price);
    if (!Number.isFinite(amountPkr) || amountPkr <= 0) {
      return res.status(400).json({ error: 'Order amount is invalid.' });
    }
    if (
      !Number.isFinite(Number(requestedAmount)) ||
      Math.round(Number(requestedAmount) * 100) !== Math.round(amountPkr * 100)
    ) {
      return res.status(409).json({ error: 'Order amount has changed. Please retry.' });
    }

    const gatewayResponse = await fetch(`${safepay.api}/order/payments/v3/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-SFPY-MERCHANT-SECRET': safepaySecret,
      },
      body: JSON.stringify({
        merchant_api_key: safepayApiKey,
        intent: 'CYBERSOURCE',
        mode: 'payment',
        amount: Math.round(amountPkr * 100),
        currency: 'PKR',
        metadata: { order_id: orderId },
      }),
    });

    const gatewayResult = await gatewayResponse.json().catch(() => null);
    const trackerToken = gatewayResult?.data?.tracker?.token;
    if (!gatewayResponse.ok || typeof trackerToken !== 'string' || !trackerToken) {
      console.error(
        'SafePay payment session creation failed with HTTP status:',
        gatewayResponse.status,
        gatewayResult?.status?.message || 'No gateway error message provided.',
      );
      if (safepayEnv === 'sandbox') {
        console.error('SafePay raw response:', JSON.stringify(gatewayResult));
      }
      return res.status(502).json({ error: 'SafePay could not start this payment.' });
    }

    const authResponse = await fetch(`${safepay.api}/client/passport/v1/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-SFPY-MERCHANT-SECRET': safepaySecret,
      },
    });
    const authResult = await authResponse.json().catch(() => null);
    const tbt = authResult?.data;
    if (!authResponse.ok || typeof tbt !== 'string' || !tbt) {
      console.error(
        'SafePay authentication token creation failed with HTTP status:',
        authResponse.status,
      );
      return res.status(502).json({ error: 'SafePay could not authorize this checkout.' });
    }

    const adminSupabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: currentOrder, error: currentError } = await adminSupabase
      .from('orders')
      .select('payment_trackers')
      .eq('id', order.id)
      .eq('user_id', user.id)
      .maybeSingle();
    let bindError = currentError;
    if (!bindError) {
      const trackers = [
        ...(currentOrder?.payment_trackers ?? []),
        trackerToken,
      ].slice(-10);
      const payloads = [
        {
          payment_trackers: trackers,
          payment_tracker: trackerToken,
          payment_method: method,
          payment_status: 'pending',
          amount_pkr: amountPkr,
        },
        { payment_trackers: trackers, payment_tracker: trackerToken },
        { payment_trackers: trackers },
      ];
      for (const payload of payloads) {
        const saved = await adminSupabase
          .from('orders')
          .update(payload)
          .eq('id', order.id)
          .eq('user_id', user.id)
          .eq('status', 'Pending Payment')
          .select('id, payment_trackers')
          .maybeSingle();
        bindError = saved.error;
        if (
          !bindError &&
          Array.isArray(saved.data?.payment_trackers) &&
          saved.data.payment_trackers.includes(trackerToken)
        ) {
          break;
        }
        if (!bindError) {
          bindError = new Error('The payment tracker was not stored on the order.');
        }
      }
    }
    if (bindError) {
      console.error('Could not save the payment tracker on the order:', bindError.message);
      return res.status(500).json({
        error:
          safepayEnv === 'sandbox'
            ? `Unable to start SafePay checkout. [debug] could not save tracker: ${bindError.message}`
            : 'Unable to start SafePay checkout.',
      });
    }

    // SafePay sends the shopper to redirect_url?tracker=track_...
    // A query string already on this URL is dropped, so the order is matched
    // from the tracker saved above.
    const successUrl = new URL(`/dashboard/${routeId}`, appUrl);
    const cancelUrl = new URL(`/process-payment/${routeId}`, appUrl);
    cancelUrl.searchParams.set('payment', 'cancelled');

    const checkoutUrl = new URL(safepay.checkout);
    checkoutUrl.searchParams.set('environment', safepayEnv);
    checkoutUrl.searchParams.set('tracker', trackerToken);
    checkoutUrl.searchParams.set('tbt', tbt);
    checkoutUrl.searchParams.set('source', 'hosted');
    checkoutUrl.searchParams.set('order_id', orderId);
    checkoutUrl.searchParams.set('redirect_url', successUrl.toString());
    checkoutUrl.searchParams.set('cancel_url', cancelUrl.toString());

    return res.status(200).json({ checkoutUrl: checkoutUrl.toString() });
  } catch (error) {
    console.error('Unable to create SafePay checkout:', error);
    return res.status(500).json({
      error:
        safepayEnv === 'sandbox'
          ? `Unable to start SafePay checkout. [debug] ${error?.message || error}`
          : 'Unable to start SafePay checkout.',
    });
  }
}
import Razorpay from 'razorpay';
import crypto from 'crypto';

const keyId = process.env.RAZORPAY_KEY_ID || '';
const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';

let razorpayClient: Razorpay | null = null;

export function getRazorpayClient(): Razorpay | null {
  if (!razorpayClient && keyId && keySecret) {
    try {
      razorpayClient = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });
    } catch (err) {
      console.error('Failed to initialize Razorpay SDK:', err);
      razorpayClient = null;
    }
  }
  return razorpayClient;
}

export interface CreateOrderPayload {
  amountInRupees: number;
  receipt: string;
  notes?: Record<string, string>;
}

export async function createRazorpayOrder(payload: CreateOrderPayload) {
  const { amountInRupees, receipt, notes } = payload;
  const amountInPaise = Math.round(amountInRupees * 100);

  if (amountInPaise <= 0) {
    throw new Error('Order total must be greater than zero.');
  }

  const client = getRazorpayClient();

  if (!client || !keyId || !keySecret) {
    throw new Error('Razorpay payment gateway is not properly configured. Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET.');
  }

  try {
    const order = await client.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      notes: notes || {},
    });

    return {
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      status: order.status,
      keyId,
    };
  } catch (err: any) {
    console.error('Razorpay API order creation failed:', err);
    throw new Error(err?.error?.description || err.message || 'Razorpay order creation failed');
  }
}

export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = params;

  if (!keySecret) {
    console.error('RAZORPAY_KEY_SECRET is not configured. Payment verification failed closed.');
    return false;
  }

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(body)
    .digest('hex');

  return crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(razorpaySignature));
}

export function verifyRazorpayWebhookSignature(rawBody: string | Buffer, signature: string): boolean {
  if (!webhookSecret) {
    console.error('RAZORPAY_WEBHOOK_SECRET is not configured. Webhook verification failed closed.');
    return false;
  }

  if (!rawBody || !signature) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  return crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(signature));
}

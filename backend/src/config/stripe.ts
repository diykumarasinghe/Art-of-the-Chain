import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_51DummyStripeKeyHere123456789';

if (!stripeSecretKey.startsWith('sk_test_')) {
  throw new Error('CRITICAL ERROR: Only Stripe TEST MODE keys (starting with sk_test_) are allowed for local development!');
}

export const isStripeMock = stripeSecretKey.includes('Dummy') || stripeSecretKey.includes('dummy');

export const stripe = new Stripe(stripeSecretKey);
export default stripe;


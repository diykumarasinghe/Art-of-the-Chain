import express, { Router } from 'express';
import { handleStripeWebhook } from '../controllers/webhookController.js';

const router = Router();

// Stripe Webhook needs the raw request body (Buffer) to verify the signature.
// Applying express.raw middleware locally to this route to prevent interfering with JSON parser globally.
router.post('/stripe', express.raw({ type: 'application/json' }), handleStripeWebhook as any);

export default router;

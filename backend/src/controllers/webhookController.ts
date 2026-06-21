import { Request, Response } from 'express';
import stripe from '../config/stripe.js';
import { Order } from '../models/Order.js';
import { Notification } from '../models/Notification.js';
import { sendAdminPaymentAlert, sendUserStatusUpdateAlert } from '../services/whatsapp.js';
import { sendOrderStatusUpdateEmail } from '../services/email.js';

/**
 * @desc    Handle Stripe Webhook events
 * @route   POST /api/webhooks/stripe
 * @access  Public (Stripe signing verification required)
 */
export const handleStripeWebhook = async (req: Request, res: Response): Promise<void> => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_dummyWebhookSecret123456789';

  let event: any;

  try {
    if (!sig) {
      res.status(400).send('Stripe Signature header missing.');
      return;
    }

    // Verify webhook signature (requires raw request body buffer)
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: any) {
    console.error(`[stripe-webhook-error]: Signature verification failed:`, err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  // Handle Stripe events
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    const orderId = session.metadata?.orderId;
    const orderStrId = session.metadata?.orderStrId;

    console.log(`[stripe-webhook]: Received payment for order ${orderStrId} (ID: ${orderId})`);

    try {
      const order = await Order.findById(orderId).populate('userId', 'name email');
      if (order) {
        // Update payment and order status
        order.payment.status = 'PAID';
        order.payment.paymentStatus = 'PAID';
        order.payment.paymentType = 'ONLINE';
        order.payment.paymentIntentId = session.payment_intent as string;
        order.status = 'PAYMENT_COMPLETED';
        order.payment.paymentVerifiedAt = new Date();
        if (!order.payment.paymentReceiptNumber) {
          const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
          const randomHex = Math.floor(1000 + Math.random() * 9000).toString();
          order.payment.paymentReceiptNumber = `ATC-PAY-${dateStr}-${randomHex}`;
        }

        if (!order.statusHistory) {
          order.statusHistory = [];
        }
        order.statusHistory.push({
          status: 'PAYMENT_COMPLETED',
          changedAt: new Date(),
          note: 'Stripe webhook payment confirmed'
        });

        await order.save();

        // Create database notification for Customer
        await Notification.create({
          recipientId: order.userId._id || order.userId,
          recipientRole: 'USER',
          title: 'Payment Confirmed ✓',
          message: `Your payment for order #${order.orderId} was confirmed. Your order is now in production.`,
          orderId: order.orderId,
          type: 'PAYMENT_CONFIRMED'
        });

        const user: any = order.userId;
        const totalPaid = order.pricing.totalPrice || 0;

        // Create database notification for Admin
        await Notification.create({
          recipientRole: 'ADMIN',
          title: 'Payment Confirmed 💰',
          message: `Payment of LKR ${totalPaid.toLocaleString()} was confirmed for order #${order.orderId} by customer ${user.name}.`,
          orderId: order.orderId,
          type: 'PAYMENT_RECEIVED'
        });

        // Notify ADMIN via WhatsApp about payment
        await sendAdminPaymentAlert(order.orderId, user.name, totalPaid);

        // Notify USER via WhatsApp about receipt
        await sendUserStatusUpdateAlert(order.orderId, order.customOrder.whatsappNumber, 'PAYMENT_COMPLETED');

        // Notify USER via Email
        await sendOrderStatusUpdateEmail(user.email, user.name, order.orderId, 'PAYMENT_COMPLETED');

        console.log(`[stripe-webhook]: Order ${order.orderId} updated to PAYMENT_COMPLETED`);
      } else {
        console.error(`[stripe-webhook]: Order reference not found for ID: ${orderId}`);
      }
    } catch (dbError) {
      console.error(`[stripe-webhook-db-error]: Failed to update order status:`, dbError);
      res.status(500).send('Database update failed');
      return;
    }
  }

  // Return 200 to acknowledge receipt of event
  res.status(200).json({ received: true });
};

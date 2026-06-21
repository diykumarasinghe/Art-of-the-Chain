import stripe, { isStripeMock } from '../config/stripe.js';
import { IOrderDocument } from '../models/Order.js';

export const createStripeSession = async (
  order: IOrderDocument,
  userEmail: string
): Promise<any> => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
  
  if (!order.pricing.itemPrice) {
    throw new Error('Cannot create checkout session: Item price is not quoted yet.');
  }

  if (isStripeMock) {
    console.log(`\n--- [STRIPE MOCK PAYMENT SESSION CREATED] ---`);
    console.log(`Order ID: ${order.orderId}`);
    console.log(`---------------------------------------------\n`);
    return {
      id: `cs_test_mock_${order.orderId}_${Date.now()}`,
      url: `${clientUrl}/dashboard?payment=success&orderId=${order.orderId}`,
    };
  }

  const lineItems: any[] = [
    {
      price_data: {
        currency: 'lkr',
        product_data: {
          name: `Handmade Crochet Doll - ${order.customOrder.dollType}`,
          description: `Custom order #${order.orderId}. Size: ${order.customOrder.size}, Colors: ${order.customOrder.color}, Accessories: ${order.customOrder.accessories}`,
        },
        unit_amount: Math.round(order.pricing.itemPrice * 100), // Stripe expects amounts in cents/cents-equivalent (LKR cents)
      },
      quantity: 1,
    },
  ];

  // Add delivery charge line item if greater than 0
  if (order.pricing.deliveryCharge && order.pricing.deliveryCharge > 0) {
    lineItems.push({
      price_data: {
        currency: 'lkr',
        product_data: {
          name: 'Delivery Charge',
          description: `Courier delivery to ${order.delivery.district} district.`,
        },
        unit_amount: Math.round(order.pricing.deliveryCharge * 100),
      },
      quantity: 1,
    });
  }

  // Create Stripe checkout session
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: lineItems,
    mode: 'payment',
    customer_email: userEmail,
    success_url: `${clientUrl}/dashboard?payment=success&orderId=${order.orderId}`,
    cancel_url: `${clientUrl}/dashboard?payment=cancelled&orderId=${order.orderId}`,
    metadata: {
      orderId: order._id.toString(),
      orderStrId: order.orderId,
    },
  });

  return session;
};

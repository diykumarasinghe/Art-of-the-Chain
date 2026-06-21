import twilioClient from '../config/twilio.js';
import { NotificationLog } from '../models/NotificationLog.js';

/**
 * Normalizes a phone number to Twilio's WhatsApp format (e.g. whatsapp:+94771234567)
 */
const formatWhatsAppNumber = (phone: string): string => {
  const cleaned = phone.trim();
  if (cleaned.startsWith('whatsapp:')) {
    return cleaned;
  }
  // Ensure the phone has a '+' sign, default to Sri Lanka (+94) if it looks like a local mobile number
  if (cleaned.startsWith('0')) {
    return `whatsapp:+94${cleaned.slice(1)}`;
  }
  if (!cleaned.startsWith('+')) {
    return `whatsapp:+${cleaned}`;
  }
  return `whatsapp:${cleaned}`;
};

/**
 * Sends a WhatsApp message using Twilio API and saves log to MongoDB.
 */
export const sendWhatsAppMessage = async (to: string, body: string, orderId?: string): Promise<boolean> => {
  const formattedTo = formatWhatsAppNumber(to);
  const from = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';
  
  try {
    // Check if real Twilio credentials are provided
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const isMock = !sid || sid.startsWith('your_') || sid.includes('dummy');

    if (isMock) {
      console.log(`\n--- [TWILIO WHATSAPP MOCK NOTIFICATION] ---`);
      console.log(`To: ${formattedTo}`);
      console.log(`From: ${from}`);
      console.log(`Body: ${body}`);
      console.log(`-------------------------------------------\n`);
    } else {
      const message = await twilioClient.messages.create({
        body,
        from,
        to: formattedTo,
      });

      console.log(`[twilio]: WhatsApp message sent successfully. SID: ${message.sid}`);
    }

    // Save notification log to MongoDB
    await NotificationLog.create({
      recipient: formattedTo,
      type: 'WHATSAPP',
      orderId,
      content: body,
      status: 'SENT'
    });

    return true;
  } catch (error: any) {
    console.error(`[twilio]: Failed to send WhatsApp message:`, error);
    try {
      await NotificationLog.create({
        recipient: formattedTo,
        type: 'WHATSAPP',
        orderId,
        content: body,
        status: 'FAILED'
      });
    } catch (logError) {
      console.error(`Failed to save WhatsApp error log to database:`, logError);
    }
    return false;
  }
};

/**
 * Sends an alert to the Admin about a new order.
 */
export const sendAdminNewOrderAlert = async (orderId: string, customerName: string): Promise<boolean> => {
  const adminNumber = process.env.ADMIN_WHATSAPP_NUMBER || 'whatsapp:+94770000000';
  const body = `🧶 New Custom Order Received!\n\nOrder ID: *${orderId}*\nCustomer: *${customerName}*\n\nPlease log in to the admin dashboard to review, set pricing, and send the quotation.`;
  return sendWhatsAppMessage(adminNumber, body, orderId);
};

/**
 * Sends an alert to the Admin when a user completes payment.
 */
export const sendAdminPaymentAlert = async (orderId: string, customerName: string, amount: number): Promise<boolean> => {
  const adminNumber = process.env.ADMIN_WHATSAPP_NUMBER || 'whatsapp:+94770000000';
  const body = `💳 Payment Confirmed!\n\nOrder ID: *${orderId}*\nCustomer: *${customerName}*\nAmount: *LKR ${amount}*\n\nThe payment has been successfully processed. Please update the order status to CONFIRMED or PROCESSING to begin.`;
  return sendWhatsAppMessage(adminNumber, body, orderId);
};

/**
 * Sends a notification to the User when their order is quoted.
 */
export const sendUserQuoteAlert = async (orderId: string, toPhone: string, totalPrice: number): Promise<boolean> => {
  const body = `✨ Art of the Chain Quotation!\n\nYour order *${orderId}* has been reviewed and quoted.\n\n*Total Amount:* LKR ${totalPrice}\n\nPlease visit your dashboard to view the quotation details, approve, and proceed to the Stripe checkout. Note that the quote may expire.`;
  return sendWhatsAppMessage(toPhone, body, orderId);
};

/**
 * Sends status updates to the User.
 */
export const sendUserStatusUpdateAlert = async (
  orderId: string, 
  toPhone: string, 
  status: string,
  extraDetails?: string
): Promise<boolean> => {
  let emoji = '📦';
  let message = `Your order status is now *${status.replace(/_/g, ' ')}*.`;

  switch (status) {
    case 'CONFIRMED':
      emoji = '✅';
      message = 'Your order is confirmed and will start production shortly!';
      break;
    case 'PROCESSING':
      emoji = '🧵';
      message = 'Our artisans are now handcrafting your custom crochet item!';
      break;
    case 'QUALITY_CHECK':
      emoji = '🔍';
      message = 'Your crochet doll has been made! We are performing final quality checks and trimming.';
      break;
    case 'READY_FOR_PICKUP':
      emoji = '🎁';
      message = 'Your crochet item is fully packed and ready for dispatch.';
      break;
    case 'DISPATCHED':
      emoji = '🚚';
      message = 'Your order is on its way!';
      break;
    case 'DELIVERED':
      emoji = '🎉';
      message = 'Your order has been delivered! We hope you love your handmade crochet item from Art of the Chain.';
      break;
    case 'REJECTED':
      emoji = '❌';
      message = `Your order request was rejected.`;
      break;
    case 'CANCELLED':
      emoji = '🚫';
      message = 'Your order has been cancelled.';
      break;
  }

  let body = `${emoji} *Order Update (${orderId})*\n\n${message}`;
  if (extraDetails) {
    body += `\n\n*Details:* ${extraDetails}`;
  }
  
  return sendWhatsAppMessage(toPhone, body, orderId);
};

/**
 * Sends an alert to the Admin when a user uploads a bank transfer slip.
 */
export const sendAdminBankTransferAlert = async (orderId: string, customerName: string, amount: number): Promise<boolean> => {
  const adminNumber = process.env.ADMIN_WHATSAPP_NUMBER || 'whatsapp:+94770000000';
  const body = `📄 Bank Transfer Slip Uploaded!\n\nOrder ID: *${orderId}*\nCustomer: *${customerName}*\nAmount: *LKR ${amount}*\n\nA bank transfer slip has been uploaded. Please log in to the admin dashboard to verify the payment receipt.`;
  return sendWhatsAppMessage(adminNumber, body, orderId);
};

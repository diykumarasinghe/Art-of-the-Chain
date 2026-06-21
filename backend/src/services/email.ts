import transporter from '../config/nodemailer.js';
import { NotificationLog } from '../models/NotificationLog.js';

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  orderId?: string;
}

/**
 * Sends an email using SMTP transport and logs it in MongoDB.
 */
export const sendEmail = async ({ to, subject, html, orderId }: EmailPayload): Promise<boolean> => {
  try {
    const from = process.env.EMAIL_FROM || 'Art of the Chain <noreply@artofthechain.com>';
    
    // Check if nodemailer credentials are dummy
    const user = process.env.EMAIL_USER;
    const isMock = !user || user.startsWith('your_') || user.includes('dummy');

    if (isMock) {
      console.log(`\n--- [EMAIL MOCK NOTIFICATION] ---`);
      console.log(`To: ${to}`);
      console.log(`From: ${from}`);
      console.log(`Subject: ${subject}`);
      console.log(`Body (HTML length): ${html.length} chars`);
      console.log(`---------------------------------\n`);
    } else {
      await transporter.sendMail({
        from,
        to,
        subject,
        html,
      });

      console.log(`[nodemailer]: Email sent successfully to ${to}`);
    }

    // Save log in MongoDB
    await NotificationLog.create({
      recipient: to,
      type: 'EMAIL',
      orderId,
      subject,
      content: html,
      status: 'SENT'
    });

    return true;
  } catch (error) {
    console.error(`[nodemailer]: Failed to send email:`, error);
    try {
      await NotificationLog.create({
        recipient: to,
        type: 'EMAIL',
        orderId,
        subject,
        content: html,
        status: 'FAILED'
      });
    } catch (logError) {
      console.error(`Failed to save Email error log to database:`, logError);
    }
    return false;
  }
};

/**
 * Sent to user when they submit an order.
 */
export const sendOrderSubmittedEmail = async (
  email: string,
  name: string,
  orderId: string,
  dollType: string
): Promise<boolean> => {
  const subject = `Order Submitted: Custom Crochet Doll (Order #${orderId})`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #6366f1;">🧶 Order Received!</h2>
      <p>Hi ${name},</p>
      <p>Thank you for submitting your custom crochet order to <strong>Art of the Chain</strong>.</p>
      <p>We've successfully received your order request for a <strong>${dollType}</strong> doll. Below are the details:</p>
      
      <div style="background-color: #f9fafb; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Order ID:</strong> ${orderId}</p>
        <p style="margin: 5px 0;"><strong>Status:</strong> PENDING REVIEW</p>
      </div>

      <p><strong>What happens next?</strong></p>
      <ol>
        <li>Our artisans will review your custom specifications (size, details, and reference images).</li>
        <li>We will verify if it can be crafted by your requested date.</li>
        <li>Within 24-48 hours, we will update the order with the final price and delivery charge quote.</li>
      </ol>
      
      <p>You will receive another notification as soon as the quote is ready. You will be able to review and pay for the order then.</p>
      
      <p style="margin-top: 30px;">Best regards,<br><strong>Art of the Chain team</strong></p>
    </div>
  `;

  return sendEmail({ to: email, subject, html, orderId });
};

/**
 * Sent to user when the admin reviews the order and sends a quote.
 */
export const sendOrderQuotedEmail = async (
  email: string,
  name: string,
  orderId: string,
  itemPrice: number,
  deliveryCharge: number,
  totalPrice: number
): Promise<boolean> => {
  const subject = `Your Quote is Ready: Order #${orderId}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #4f46e5;">✨ Your Crochet Quotation is Ready!</h2>
      <p>Hi ${name},</p>
      <p>Good news! We have reviewed your custom order specifications for <strong>Order #${orderId}</strong> and prepared a quotation.</p>
      
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 16px;">
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px 0; color: #666;">Custom Item Cost</td>
          <td style="padding: 10px 0; text-align: right; font-weight: bold;">LKR ${itemPrice.toLocaleString()}</td>
        </tr>
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px 0; color: #666;">Delivery Charge</td>
          <td style="padding: 10px 0; text-align: right; font-weight: bold;">LKR ${deliveryCharge.toLocaleString()}</td>
        </tr>
        <tr style="font-size: 18px; font-weight: bold; color: #4f46e5;">
          <td style="padding: 15px 0;">Total Price</td>
          <td style="padding: 15px 0; text-align: right;">LKR ${totalPrice.toLocaleString()}</td>
        </tr>
      </table>

      <div style="text-align: center; margin: 30px 0;">
        <a href="http://localhost:3000/dashboard" style="background-color: #6366f1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">View Order & Pay</a>
      </div>

      <p>Please note: payments are securely processed through Stripe. Production will begin as soon as your payment is completed.</p>
      
      <p style="margin-top: 30px;">Best regards,<br><strong>Art of the Chain team</strong></p>
    </div>
  `;

  return sendEmail({ to: email, subject, html, orderId });
};

/**
 * Sent to user when the admin rejects the order request.
 */
export const sendOrderRejectedEmail = async (
  email: string,
  name: string,
  orderId: string,
  reason: string
): Promise<boolean> => {
  const subject = `Update Regarding Order #${orderId}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #6366f1;">Update Regarding Order #${orderId}</h2>
      <p>Hi ${name},</p>
      <p>Thank you for your interest in <strong>Art of the Chain</strong>.</p>
      <p>We've reviewed your request for custom order <strong>#${orderId}</strong>. Unfortunately, we are unable to accept this order at this time.</p>
      
      <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; border-radius: 4px; margin: 20px 0;">
        <p style="margin: 0; color: #991b1b;"><strong>Reason for rejection:</strong></p>
        <p style="margin: 5px 0 0 0; color: #7f1d1d;">${reason}</p>
      </div>

      <p>This is usually due to artisan availability, scheduling conflicts, or material constraints for the requested design. We sincerely apologize for the inconvenience.</p>
      
      <p style="margin-top: 30px;">Best regards,<br><strong>Art of the Chain team</strong></p>
    </div>
  `;

  return sendEmail({ to: email, subject, html, orderId });
};

/**
 * Sent to user when the order status changes (e.g. dispatched with tracking).
 */
export const sendOrderStatusUpdateEmail = async (
  email: string,
  name: string,
  orderId: string,
  status: string,
  extraDetails?: string
): Promise<boolean> => {
  const subject = `Status Update: Order #${orderId} - ${status.replace(/_/g, ' ')}`;
  
  let bodyContent = `<p>Your custom order status has been updated to <strong>${status.replace(/_/g, ' ')}</strong>.</p>`;

  if (status === 'DISPATCHED') {
    bodyContent = `
      <p>🎉 Exciting news! Your handcrafted crochet package has been dispatched.</p>
      <p>It is being delivered via manual 3rd party courier. Below are your delivery details:</p>
      <div style="background-color: #f9fafb; padding: 15px; border-radius: 6px; margin: 20px 0;">
        ${extraDetails || 'Courier details are being processed.'}
      </div>
    `;
  } else if (status === 'DELIVERED') {
    bodyContent = `
      <p>🎉 Your order has been delivered successfully!</p>
      <p>We hope you love your custom crochet item. Thank you for supporting local Sri Lankan artisans!</p>
    `;
  } else if (status === 'CONFIRMED') {
    bodyContent = `<p>✅ Payment confirmed! Your order is official. Our artisans will start handcrafting your item shortly.</p>`;
  } else if (status === 'PROCESSING') {
    bodyContent = `<p>🧶 Your order is now in production! Our artisans are bringing your vision to life.</p>`;
  } else if (status === 'QUALITY_CHECK') {
    bodyContent = `<p>🔍 Production complete! We are performing final inspections and packing your custom doll.</p>`;
  } else if (status === 'READY_FOR_PICKUP') {
    bodyContent = `<p>🎁 Your custom package is sealed and ready for courier pickup.</p>`;
  }

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #4f46e5;">📦 Order Update</h2>
      <p>Hi ${name},</p>
      ${bodyContent}
      
      <p style="margin-top: 20px; font-size: 14px; color: #666;">Order reference: #${orderId}</p>
      <p style="margin-top: 30px;">Best regards,<br><strong>Art of the Chain team</strong></p>
    </div>
  `;

  return sendEmail({ to: email, subject, html, orderId });
};

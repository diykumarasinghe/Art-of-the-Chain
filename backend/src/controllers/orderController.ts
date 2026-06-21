import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Order } from '../models/Order.js';
import { Notification } from '../models/Notification.js';
import PDFDocument from 'pdfkit';
import { calculateDeliveryCharge, generateOrderId } from '../utils/helpers.js';
import { createStripeSession } from '../services/stripe.js';
import { sendAdminNewOrderAlert, sendUserStatusUpdateAlert, sendAdminPaymentAlert, sendAdminBankTransferAlert } from '../services/whatsapp.js';
import { sendOrderSubmittedEmail, sendOrderStatusUpdateEmail } from '../services/email.js';
import stripe from '../config/stripe.js';

/**
 * @desc    Create a new custom order
 * @route   POST /api/orders
 * @access  Private
 */
export const createOrder = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Role validation: Only USER can place custom orders
    if (req.user?.role === 'ADMIN') {
      res.status(403).json({ message: 'Admin cannot place customer orders.' });
      return;
    }
    if (req.user?.role !== 'USER') {
      res.status(403).json({ message: 'Only role USER can create orders.' });
      return;
    }

    const {
      dollType,
      color,
      accessories,
      size,
      specialRequests,
      preferredDeliveryDate,
      deliveryAddress,
      district,
      whatsappNumber,
    } = req.body;

    // Validate presence of required inputs
    if (
      !dollType ||
      !color ||
      !accessories ||
      !size ||
      !preferredDeliveryDate ||
      !deliveryAddress ||
      !district ||
      !whatsappNumber
    ) {
      res.status(400).json({ message: 'Please provide all required fields.' });
      return;
    }

    // Process reference images (max 3, parsed by upload middleware or JSON body)
    let referenceImages: string[] = [];
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      (req.files as Express.Multer.File[]).forEach((file) => {
        referenceImages.push(file.path); // Cloudinary URL path
      });
    } else if (req.body.referenceImages) {
      try {
        referenceImages = Array.isArray(req.body.referenceImages)
          ? req.body.referenceImages
          : JSON.parse(req.body.referenceImages);
      } catch (e) {
        if (typeof req.body.referenceImages === 'string') {
          referenceImages = [req.body.referenceImages];
        }
      }
    }

    // Pre-calculate delivery charge based on district
    const deliveryCharge = calculateDeliveryCharge(district);

    // Generate unique order ID
    const orderId = generateOrderId();

    const order = await Order.create({
      orderId,
      userId: (req.user as any).id || req.user!._id,
      customOrder: {
        dollType,
        color,
        accessories,
        size,
        referenceImages,
        specialRequests,
        preferredDeliveryDate: new Date(preferredDeliveryDate),
        whatsappNumber,
      },
      delivery: {
        address: deliveryAddress,
        district,
      },
      pricing: {
        deliveryCharge,
      },
      status: 'PENDING_REVIEW',
      statusHistory: [{
        status: 'PENDING_REVIEW',
        changedAt: new Date(),
        note: 'Order placed by customer'
      }]
    });

    // Notify ADMIN via database notification
    await Notification.create({
      recipientRole: 'ADMIN',
      title: 'New Order Placed 🧶',
      message: `A new custom order request #${orderId} was placed by ${req.user!.name}.`,
      orderId,
      type: 'NEW_ORDER'
    });

    // Notify ADMIN via WhatsApp
    await sendAdminNewOrderAlert(orderId, req.user!.name);

    // Notify USER via Email confirmation
    await sendOrderSubmittedEmail(req.user!.email, req.user!.name, orderId, dollType);

    res.status(201).json({
      success: true,
      message: 'Custom order request submitted successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's orders
 * @route   GET /api/orders/my
 * @access  Private
 */
export const getMyOrders = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (req.user?.role === 'ADMIN') {
      res.status(403).json({ message: 'Admin cannot view customer orders.' });
      return;
    }
    const orders = await Order.find({ userId: req.user!._id })
      .populate('userId', 'name email phone role')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get order details
 * @route   GET /api/orders/:orderId
 * @access  Private
 */
export const getOrderDetails = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (req.user?.role === 'ADMIN') {
      res.status(403).json({ message: 'Admin cannot view customer orders.' });
      return;
    }

    const { orderId } = req.params;

    // Try finding by orderId (string) or _id (Mongoose object id)
    let order = await Order.findOne({ orderId }).populate('userId', 'name email phone role');
    if (!order && typeof orderId === 'string' && orderId.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(orderId).populate('userId', 'name email phone role');
    }

    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    // Verify ownership
    if (order.userId._id.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized to access this order.' });
      return;
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create Stripe checkout session for paying order quotation
 * @route   POST /api/orders/:orderId/pay
 * @access  Private
 */
export const payOrder = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({ orderId });
    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    // Check ownership
    if (order.userId.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized to pay for this order.' });
      return;
    }

    // Crucial rule: Check if quote has been sent
    if (order.status !== 'QUOTE_SENT' && order.status !== 'PAYMENT_PENDING') {
      res.status(400).json({ 
        message: 'Payment is not available yet. This order must be reviewed and quoted by an Administrator first.' 
      });
      return;
    }

    if (!order.pricing.itemPrice) {
      res.status(400).json({ message: 'Item price has not been set by Administrator.' });
      return;
    }

    // Create Stripe Session
    const session = await createStripeSession(order, req.user!.email);

    // Save Stripe session details and change status to PAYMENT_PENDING
    order.payment.stripeSessionId = session.id;
    if (order.status === 'QUOTE_SENT') {
      order.status = 'PAYMENT_PENDING';
    }
    await order.save();

    res.status(200).json({
      success: true,
      url: session.url, // Send Checkout page URL to frontend
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel order request
 * @route   POST /api/orders/:orderId/cancel
 * @access  Private
 */
export const cancelOrder = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({ orderId }).populate('userId', 'name email whatsappNumber');
    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    // Check ownership
    if (order.userId._id.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized to cancel this order.' });
      return;
    }

    // Cancel rules: Cannot cancel if payment is already processed
    const cancellableStatuses = ['PENDING_REVIEW', 'QUOTE_SENT', 'PAYMENT_PENDING'];
    if (!cancellableStatuses.includes(order.status) || order.payment.status === 'PAID') {
      res.status(400).json({ 
        message: `Cannot cancel order. The current status is: ${order.status.replace(/_/g, ' ')}.` 
      });
      return;
    }

    // Update status
    order.status = 'CANCELLED';
    order.payment.status = 'CANCELLED';

    if (!order.statusHistory) {
      order.statusHistory = [];
    }
    order.statusHistory.push({
      status: 'CANCELLED',
      changedAt: new Date(),
      note: 'Cancelled by customer'
    });

    await order.save();

    // Create database notification for Admin
    await Notification.create({
      recipientRole: 'ADMIN',
      title: 'Order Cancelled 🚫',
      message: `Customer ${req.user!.name} cancelled order #${order.orderId}.`,
      orderId: order.orderId,
      type: 'CANCELLED'
    });

    // Notify User
    await sendUserStatusUpdateAlert(order.orderId, order.customOrder.whatsappNumber, 'CANCELLED');
    await sendOrderStatusUpdateEmail(req.user!.email, req.user!.name, order.orderId, 'CANCELLED');

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify Stripe payment status manually
 * @route   POST /api/orders/:orderId/verify-payment
 * @access  Private
 */
export const verifyPayment = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({ orderId }).populate('userId', 'name email');
    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    // Check ownership
    if (order.userId._id.toString() !== req.user!._id.toString() && req.user!.role !== 'ADMIN') {
      res.status(403).json({ message: 'Not authorized to verify this payment.' });
      return;
    }

    // If already paid, return early
    if (order.payment.status === 'PAID') {
      res.status(200).json({
        success: true,
        message: 'Payment already verified.',
        order,
      });
      return;
    }

    const sessionId = order.payment.stripeSessionId;
    if (!sessionId) {
      res.status(400).json({ message: 'No Stripe session found for this order.' });
      return;
    }

    let session: any;
    if (sessionId.startsWith('cs_test_mock_')) {
      session = {
        payment_status: 'paid',
        payment_intent: `pi_mock_${Date.now()}`
      };
    } else {
      // Retrieve checkout session from Stripe
      session = await stripe.checkout.sessions.retrieve(sessionId);
    }

    if (session.payment_status === 'paid') {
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
        note: 'Stripe payment verification successful'
      });

      await order.save();

      // Create database notification for Customer
      await Notification.create({
        recipientId: order.userId._id || order.userId,
        recipientRole: 'USER',
        title: 'Payment Confirmed ✓',
        message: `Your payment for order #${order.orderId} was verified. Your order is now in production.`,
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

      res.status(200).json({
        success: true,
        message: 'Payment verified successfully.',
        order,
      });
    } else {
      res.status(400).json({
        success: false,
        message: `Stripe checkout session is not completed. Status: ${session.payment_status}`,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit bank transfer payment details (Customer only)
 * @route   PATCH /api/orders/:orderId/bank-transfer
 * @access  Private
 */
export const submitBankTransfer = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (req.user?.role !== 'USER') {
      res.status(403).json({ message: 'Only normal customer users can submit bank transfer slips.' });
      return;
    }

    const { orderId } = req.params;
    const { paymentSlipUrl } = req.body;

    if (!paymentSlipUrl) {
      res.status(400).json({ message: 'Please provide the payment slip filename.' });
      return;
    }

    // Try finding by orderId (string) or _id (Mongoose object id)
    let order = await Order.findOne({ orderId });
    if (!order && typeof orderId === 'string' && orderId.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(orderId);
    }

    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    // Check ownership (Do not trust userId from req.body)
    if (order.userId.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized to submit payment for this order.' });
      return;
    }

    // Update payment details and status to PAYMENT_PENDING
    order.payment.paymentType = 'BANK_TRANSFER';
    order.payment.paymentSlipUrl = paymentSlipUrl;
    order.payment.status = 'PENDING';
    order.status = 'PAYMENT_PENDING';

    if (!order.statusHistory) {
      order.statusHistory = [];
    }
    order.statusHistory.push({
      status: 'PAYMENT_PENDING',
      changedAt: new Date(),
      note: 'Bank transfer slip uploaded'
    });

    await order.save();

    // Create database notification for Admin
    await Notification.create({
      recipientRole: 'ADMIN',
      title: 'Bank Transfer Slip Uploaded 📄',
      message: `Customer ${req.user!.name} uploaded a bank transfer slip for order #${order.orderId}.`,
      orderId: order.orderId,
      type: 'SLIP_UPLOADED'
    });

    // Notify ADMIN via WhatsApp about the uploaded slip
    await sendAdminBankTransferAlert(order.orderId, req.user!.name, order.pricing.totalPrice || 0);

    res.status(200).json({
      success: true,
      message: 'Bank transfer payment slip submitted successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Download payment confirmation PDF receipt
 * @route   GET /api/orders/:orderId/payment-confirmation/download
 * @access  Private
 */
export const downloadPaymentConfirmation = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orderId } = req.params;

    let dbOrder = await Order.findOne({ orderId }).populate('userId', 'name email phone role');
    if (!dbOrder && typeof orderId === 'string' && orderId.match(/^[0-9a-fA-F]{24}$/)) {
      dbOrder = await Order.findById(orderId).populate('userId', 'name email phone role');
    }

    if (!dbOrder) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    // Protection: customer can download only their own order receipt, admin can download any
    if (dbOrder.userId._id.toString() !== req.user!._id.toString() && req.user!.role !== 'ADMIN') {
      res.status(403).json({ message: 'Not authorized to download this receipt.' });
      return;
    }

    // Allow download only when payment.paymentStatus === "PAID" or order.status === "PAYMENT_COMPLETED"
    const isPaid = dbOrder.payment.status === 'PAID' || 
                   dbOrder.payment.paymentStatus === 'PAID' || 
                   dbOrder.status === 'PAYMENT_COMPLETED' || 
                   ['CONFIRMED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'].includes(dbOrder.status);
    
    if (!isPaid) {
      res.status(403).json({ message: 'Payment is not confirmed yet.' });
      return;
    }

    // Ensure paymentReceiptNumber exists
    if (!dbOrder.payment.paymentReceiptNumber) {
      const dateStr = (dbOrder.payment.paymentVerifiedAt || new Date()).toISOString().slice(0, 10).replace(/-/g, '');
      const randomHex = Math.floor(1000 + Math.random() * 9000).toString();
      dbOrder.payment.paymentReceiptNumber = `ATC-PAY-${dateStr}-${randomHex}`;
      await dbOrder.save();
    }

    const user: any = dbOrder.userId;

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Art-of-the-Chain-Payment-Receipt-${orderId}.pdf`);

    doc.pipe(res);

    // Decorative Header (Art of the Chain theme: Pastel Violet & Pink Accent)
    doc.fillColor('#9B4DE0').fontSize(24).font('Helvetica-Bold').text('Art of the Chain', { align: 'center' });
    doc.moveDown(0.2);
    doc.fillColor('#E978A7').fontSize(14).font('Helvetica-Bold').text('Payment Confirmation Receipt', { align: 'center' });
    doc.moveDown(1.5);

    // Horizontal Separator Line
    doc.strokeColor('#F3D7FF').lineWidth(1.5).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(1.5);

    // Customer & Receipt Details Grid
    doc.fillColor('#333333').fontSize(10).font('Helvetica');

    const verifiedDate = dbOrder.payment.paymentVerifiedAt ? new Date(dbOrder.payment.paymentVerifiedAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB');

    // Right-aligned metadata
    const rightAlignX = 350;
    const startY = doc.y;

    doc.text(`Receipt No: ${dbOrder.payment.paymentReceiptNumber}`, 50, startY);
    doc.text(`Order ID: ${dbOrder.orderId}`, 50, startY + 18);
    doc.text(`Payment Date: ${verifiedDate}`, 50, startY + 36);

    doc.text(`Customer Name: ${user.name}`, rightAlignX, startY);
    doc.text(`Email: ${user.email}`, rightAlignX, startY + 18);
    doc.text(`Phone: ${user.phone || dbOrder.customOrder.whatsappNumber || 'N/A'}`, rightAlignX, startY + 36);
    
    doc.moveDown(4.5);

    // Mid Separator Line
    doc.strokeColor('#F3D7FF').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(1.5);

    // Payment Itemization Table
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#9B4DE0').text('Payment Details');
    doc.moveDown(0.8);

    doc.fontSize(10).font('Helvetica-Bold').fillColor('#333333');
    const tableY = doc.y;
    doc.text('Description', 50, tableY);
    doc.text('Details', 220, tableY);
    doc.text('Amount', 450, tableY, { align: 'right' });

    doc.strokeColor('#F3D7FF').lineWidth(0.5).moveTo(50, tableY + 14).lineTo(550, tableY + 14).stroke();
    doc.moveDown(1.5);

    doc.font('Helvetica').fillColor('#555555');
    const itemPrice = dbOrder.pricing.itemPrice || 0;
    const delivery = dbOrder.pricing.deliveryCharge || 0;
    const total = dbOrder.pricing.totalPrice || itemPrice + delivery;

    doc.text(`Handmade Crochet Doll (${dbOrder.customOrder.dollType})`, 50, doc.y);
    doc.text(`Size: ${dbOrder.customOrder.size}`, 220, doc.y - 10);
    doc.text(`LKR ${itemPrice.toLocaleString()}`, 450, doc.y - 10, { align: 'right' });
    doc.moveDown(1.2);

    if (delivery > 0) {
      doc.text('Delivery Charge', 50, doc.y);
      doc.text(`Courier to ${dbOrder.delivery.district}`, 220, doc.y - 10);
      doc.text(`LKR ${delivery.toLocaleString()}`, 450, doc.y - 10, { align: 'right' });
      doc.moveDown(1.2);
    }

    doc.strokeColor('#F3D7FF').lineWidth(0.5).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(1);

    // Total and Payment Type
    const summaryY = doc.y;
    doc.font('Helvetica-Bold').fillColor('#333333');
    doc.text(`Payment Type: ${dbOrder.payment.paymentType || 'ONLINE'}`, 50, summaryY);
    doc.text(`Payment Status: PAID`, 50, summaryY + 18);
    
    doc.fontSize(12).fillColor('#9B4DE0');
    doc.text('Total Paid:', 320, summaryY);
    doc.text(`LKR ${total.toLocaleString()}`, 450, summaryY, { align: 'right' });

    doc.moveDown(4.5);

    // Footer
    doc.strokeColor('#F3D7FF').lineWidth(1.5).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(1.5);

    doc.fontSize(10).font('Helvetica-Oblique').fillColor('#888888').text('Thank you for shopping with Art of the Chain! We appreciate your support and hope you love your handcrafted creation.', { align: 'center' });

    doc.end();
  } catch (error) {
    next(error);
  }
};

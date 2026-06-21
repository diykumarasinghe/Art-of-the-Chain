import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import PDFDocument from 'pdfkit';
import { Order, OrderStatus } from '../models/Order.js';
import { Notification } from '../models/Notification.js';
import { calculateDeliveryCharge } from '../utils/helpers.js';
import { 
  sendUserQuoteAlert, 
  sendUserStatusUpdateAlert 
} from '../services/whatsapp.js';
import { 
  sendOrderQuotedEmail, 
  sendOrderRejectedEmail, 
  sendOrderStatusUpdateEmail 
} from '../services/email.js';

/**
 * @desc    Get all orders (Admin only)
 * @route   GET /api/admin/orders
 * @access  Private/Admin
 */
export const getAllOrders = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email phone whatsappNumber role')
      .sort({ createdAt: -1 });
      
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get specific order details (Admin only)
 * @route   GET /api/admin/orders/:orderId
 * @access  Private/Admin
 */
export const getAdminOrderDetails = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orderId } = req.params;

    let order = await Order.findOne({ orderId }).populate('userId', 'name email phone whatsappNumber role');
    if (!order && typeof orderId === 'string' && orderId.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(orderId).populate('userId', 'name email phone whatsappNumber role');
    }

    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin reviews and sends quote (item price + optional delivery charge)
 * @route   POST /api/admin/orders/:orderId/quote
 * @access  Private/Admin
 */
export const sendQuote = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orderId } = req.params;
    const { itemPrice, deliveryCharge } = req.body;

    if (itemPrice === undefined || itemPrice <= 0) {
      res.status(400).json({ message: 'Please provide a valid item price.' });
      return;
    }

    const order = await Order.findOne({ orderId }).populate('userId', 'name email');
    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    // Verify order is not already paid/processing/delivered/cancelled
    const rawStatus = order.status;
    const allowableForQuote = ['PENDING_REVIEW', 'QUOTE_SENT', 'PAYMENT_PENDING'];
    if (!allowableForQuote.includes(rawStatus)) {
      res.status(400).json({ 
        message: `Cannot send quote. Order status is: ${rawStatus.replace(/_/g, ' ')}.` 
      });
      return;
    }

    // Determine delivery charge (auto-calculate if not provided)
    const finalDeliveryCharge = deliveryCharge !== undefined 
      ? Number(deliveryCharge) 
      : calculateDeliveryCharge(order.delivery.district);

    const totalPrice = Number(itemPrice) + finalDeliveryCharge;

    // Update pricing details and order status
    order.pricing = {
      itemPrice: Number(itemPrice),
      deliveryCharge: finalDeliveryCharge,
      totalPrice,
    };
    order.status = 'QUOTE_SENT';
    order.quoteExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days quote expiration

    if (!order.statusHistory) {
      order.statusHistory = [];
    }
    order.statusHistory.push({
      status: 'QUOTE_SENT',
      changedAt: new Date(),
      changedBy: req.user?._id,
      note: 'Admin sent quotation'
    });

    await order.save();

    // Create database notification for Customer
    await Notification.create({
      recipientId: order.userId._id || order.userId,
      recipientRole: 'USER',
      title: 'Quotation Received 💰',
      message: `A quotation of LKR ${totalPrice.toLocaleString()} has been sent for order #${order.orderId}. Please review and pay.`,
      orderId: order.orderId,
      type: 'QUOTE_SENT'
    });

    // Trigger WhatsApp notify
    await sendUserQuoteAlert(order.orderId, order.customOrder.whatsappNumber, totalPrice);

    // Trigger Email notify
    const user: any = order.userId;
    await sendOrderQuotedEmail(user.email, user.name, order.orderId, Number(itemPrice), finalDeliveryCharge, totalPrice);

    res.status(200).json({
      success: true,
      message: 'Quotation successfully saved and user notified.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin rejects order request with reason
 * @route   POST /api/admin/orders/:orderId/reject
 * @access  Private/Admin
 */
export const rejectOrder = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      res.status(400).json({ message: 'Please provide a reason for order rejection.' });
      return;
    }

    const order = await Order.findOne({ orderId }).populate('userId', 'name email');
    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    // Reject constraints: cannot reject once paid
    if (order.payment.status === 'PAID') {
      res.status(400).json({ message: 'Cannot reject this order; payment has already been completed.' });
      return;
    }

    order.status = 'REJECTED';
    order.rejectReason = reason;
    if (!order.statusHistory) {
      order.statusHistory = [];
    }
    order.statusHistory.push({
      status: 'REJECTED',
      changedAt: new Date(),
      changedBy: req.user?._id,
      note: `Rejected reason: ${reason}`
    });
    await order.save();

    // Create database notification for Customer
    await Notification.create({
      recipientId: order.userId._id || order.userId,
      recipientRole: 'USER',
      title: 'Order Request Rejected ❌',
      message: `Your custom order request #${order.orderId} was rejected. Reason: ${reason}`,
      orderId: order.orderId,
      type: 'REJECTED'
    });

    // Trigger WhatsApp notification
    await sendUserStatusUpdateAlert(order.orderId, order.customOrder.whatsappNumber, 'REJECTED', reason);

    // Trigger Email notification
    const user: any = order.userId;
    await sendOrderRejectedEmail(user.email, user.name, order.orderId, reason);

    res.status(200).json({
      success: true,
      message: 'Order rejected successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin updates order status manually
 * @route   PATCH /api/admin/orders/:orderId/status
 * @access  Private/Admin
 */
export const updateOrderStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (req.user?.role !== 'ADMIN') {
      res.status(403).json({ message: 'Access denied. Administrator privileges required.' });
      return;
    }

    const { orderId } = req.params;
    const { status, progress, assignedTo, estimatedCompletionDate } = req.body;

    const validStatuses: OrderStatus[] = [
      'PENDING_REVIEW',
      'QUOTE_SENT',
      'PAYMENT_PENDING',
      'PAYMENT_COMPLETED',
      'CONFIRMED',
      'PROCESSING',
      'QUALITY_CHECK',
      'READY_FOR_PICKUP',
      'DISPATCHED',
      'DELIVERED',
      'REJECTED',
      'CANCELLED',
    ];

    if (!validStatuses.includes(status)) {
      res.status(400).json({ 
        message: `Invalid status update. Allowed updates: ${validStatuses.join(', ')}` 
      });
      return;
    }

    let order = await Order.findOne({ orderId }).populate('userId', 'name email');
    if (!order && typeof orderId === 'string' && orderId.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(orderId).populate('userId', 'name email');
    }

    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    // Update production tracking fields with validation
    if (progress !== undefined && progress !== null && progress !== '') {
      const progressNum = Number(progress);
      if (isNaN(progressNum) || progressNum < 0 || progressNum > 100) {
        res.status(400).json({ message: 'Progress must be a number from 0 to 100.' });
        return;
      }
      order.progress = progressNum;
    }

    if (assignedTo !== undefined) {
      order.assignedTo = assignedTo ? String(assignedTo).trim() : 'Unassigned';
    }

    if (estimatedCompletionDate !== undefined) {
      if (estimatedCompletionDate === null || estimatedCompletionDate === '') {
        order.estimatedCompletionDate = undefined;
      } else {
        const dateVal = new Date(estimatedCompletionDate);
        if (isNaN(dateVal.getTime())) {
          res.status(400).json({ message: 'Invalid estimated completion date.' });
          return;
        }
        order.estimatedCompletionDate = dateVal;
      }
    }

    order.status = status as OrderStatus;
    
    // Automatically flag payment status if status is set to CANCELLED
    if (status === 'CANCELLED') {
      order.payment.status = 'CANCELLED';
      order.payment.paymentStatus = 'CANCELLED';
    }

    // Automatically flag payment status to PAID if status is set to PAYMENT_COMPLETED
    if (status === 'PAYMENT_COMPLETED') {
      order.payment.status = 'PAID';
      order.payment.paymentStatus = 'PAID';
      order.payment.paymentVerifiedAt = new Date();
      if (!order.payment.paymentReceiptNumber) {
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const randomHex = Math.floor(1000 + Math.random() * 9000).toString();
        order.payment.paymentReceiptNumber = `ATC-PAY-${dateStr}-${randomHex}`;
      }
    }

    if (!order.statusHistory) {
      order.statusHistory = [];
    }
    order.statusHistory.push({
      status: status as OrderStatus,
      changedAt: new Date(),
      changedBy: req.user?._id,
      note: `Status manually updated by admin`
    });

    await order.save();

    // Create database notification for Customer
    await Notification.create({
      recipientId: order.userId._id || order.userId,
      recipientRole: 'USER',
      title: status === 'PAYMENT_COMPLETED' ? 'Payment Confirmed ✓' : 'Order Status Updated 🔄',
      message: status === 'PAYMENT_COMPLETED'
        ? `Your payment for order #${order.orderId} was confirmed. Your order is now in production.`
        : `Your order #${order.orderId} status has been updated to ${status.replace(/_/g, ' ')}.`,
      orderId: order.orderId,
      type: 'STATUS_CHANGED'
    });

    // Trigger WhatsApp Notification
    await sendUserStatusUpdateAlert(order.orderId, order.customOrder.whatsappNumber, status);

    // Trigger Email Notification
    const user: any = order.userId;
    await sendOrderStatusUpdateEmail(user.email, user.name, order.orderId, status);

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status.replace(/_/g, ' ')} successfully.`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin dispatches order and adds tracking details
 * @route   POST /api/admin/orders/:orderId/dispatch
 * @access  Private/Admin
 */
export const dispatchOrder = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orderId } = req.params;
    const { courierName, trackingNumber } = req.body;

    if (!courierName) {
      res.status(400).json({ message: 'Please provide courier (delivery service) name.' });
      return;
    }

    const order = await Order.findOne({ orderId }).populate('userId', 'name email');
    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    // Set status and delivery courier details
    order.status = 'DISPATCHED';
    order.delivery.courierName = courierName;
    order.delivery.trackingNumber = trackingNumber || undefined;

    if (!order.statusHistory) {
      order.statusHistory = [];
    }
    order.statusHistory.push({
      status: 'DISPATCHED',
      changedAt: new Date(),
      changedBy: req.user?._id,
      note: `Dispatched via ${courierName}. Tracking: ${trackingNumber || 'N/A'}`
    });

    await order.save();

    // Create database notification for Customer
    await Notification.create({
      recipientId: order.userId._id || order.userId,
      recipientRole: 'USER',
      title: 'Order Dispatched 🚚',
      message: `Your order #${order.orderId} has been dispatched via ${courierName}. Tracking code: ${trackingNumber || 'N/A'}.`,
      orderId: order.orderId,
      type: 'DISPATCHED'
    });

    // Trigger user notification
    const trackingStr = trackingNumber ? `Tracking URL/Code: ${trackingNumber}` : 'No tracking code provided.';
    const alertDetails = `Delivered via ${courierName}. ${trackingStr}`;
    
    await sendUserStatusUpdateAlert(order.orderId, order.customOrder.whatsappNumber, 'DISPATCHED', alertDetails);

    const user: any = order.userId;
    const emailDetails = `<strong>Courier Service:</strong> ${courierName}<br><strong>Tracking Reference:</strong> ${trackingNumber || 'N/A'}`;
    await sendOrderStatusUpdateEmail(user.email, user.name, order.orderId, 'DISPATCHED', emailDetails);

    res.status(200).json({
      success: true,
      message: 'Order status set to DISPATCHED with tracking data.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin adds order specific private note
 * @route   POST /api/admin/orders/:orderId/notes
 * @access  Private/Admin
 */
export const addAdminNotes = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orderId } = req.params;
    const { notes } = req.body;

    if (notes === undefined) {
      res.status(400).json({ message: 'Please provide notes content.' });
      return;
    }

    const order = await Order.findOne({ orderId });
    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    order.adminNotes = notes;
    await order.save();

    res.status(200).json({
      success: true,
      message: 'Admin notes updated.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin uploads order crafting progress photos
 * @route   POST /api/admin/orders/:orderId/photos
 * @access  Private/Admin
 */
export const uploadProgressPhotosController = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({ orderId });
    if (!order) {
      res.status(404).json({ message: 'Order not found.' });
      return;
    }

    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      res.status(400).json({ message: 'Please select progress photos to upload.' });
      return;
    }

    // Append new uploaded Cloudinary paths to existing progressPhotos array
    const newPhotos = (req.files as Express.Multer.File[]).map(file => file.path);
    order.progressPhotos = [...order.progressPhotos, ...newPhotos];
    
    await order.save();

    res.status(200).json({
      success: true,
      message: `${newPhotos.length} progress photo(s) uploaded successfully.`,
      progressPhotos: order.progressPhotos,
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get monthly income / revenue report (Admin only)
 * @route   GET /api/admin/reports/monthly-income
 * @access  Private/Admin
 */
export const getMonthlyIncome = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const month = req.query.month ? Number(req.query.month) : new Date().getMonth() + 1;
    const year = req.query.year ? Number(req.query.year) : new Date().getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const allOrders = await Order.find({
      createdAt: {
        $gte: startDate,
        $lt: endDate,
      },
    }).populate('userId', 'name email phone');

    // Revenue rules:
    // Only include orders where payment status is PAID or order status is PAYMENT_COMPLETED/PROCESSING/QUALITY_CHECK/READY_FOR_PICKUP/DISPATCHED/DELIVERED.
    // Do not include PENDING_REVIEW, QUOTE_SENT, PAYMENT_PENDING, REJECTED, CANCELLED, or unpaid orders.
    const paidOrders = allOrders.filter(o => {
      const isPaidStatus = o.payment?.status === 'PAID' || o.payment?.paymentStatus === 'PAID';
      const isProductionStatus = ['PAYMENT_COMPLETED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'].includes(o.status);
      return isPaidStatus || isProductionStatus;
    });

    const totalIncome = paidOrders.reduce((sum, o) => sum + (o.pricing?.totalPrice || 0), 0);
    const paidOrdersCount = paidOrders.length;

    const pendingPaymentsCount = allOrders.filter(o => o.status === 'QUOTE_SENT' || o.status === 'PAYMENT_PENDING').length;
    const cancelledOrRejectedCount = allOrders.filter(o => o.status === 'CANCELLED' || o.status === 'REJECTED').length;

    res.status(200).json({
      success: true,
      month,
      year,
      totalIncome,
      paidOrdersCount,
      pendingPaymentsCount,
      cancelledOrRejectedCount,
      orders: paidOrders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate a PDF report of all orders (Admin only)
 * @route   GET /api/admin/orders/report/pdf
 * @access  Private/Admin
 */
export const getOrdersPdfReport = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const month = req.query.month ? Number(req.query.month) : undefined;
    const year = req.query.year ? Number(req.query.year) : undefined;

    let query: any = {};
    if (month !== undefined && year !== undefined) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 1);
      query.createdAt = {
        $gte: startDate,
        $lt: endDate,
      };
    }

    const orders = await Order.find(query)
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    const doc = new PDFDocument({ margin: 30, layout: 'landscape' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=Art-of-the-Chain-Orders-Report.pdf');

    doc.pipe(res);

    // Styling: Pastel Purple & Pink theme
    doc.fillColor('#9B4DE0').fontSize(22).font('Helvetica-Bold').text('Art of the Chain', { align: 'center' });
    doc.moveDown(0.2);
    doc.fillColor('#E978A7').fontSize(14).font('Helvetica-Bold').text('Orders Summary Report', { align: 'center' });
    
    let filterText = 'All Time';
    if (month !== undefined && year !== undefined) {
      filterText = `${month}/${year}`;
    }
    doc.fillColor('#666666').fontSize(10).font('Helvetica').text(`Period: ${filterText}  |  Generated: ${new Date().toLocaleDateString()}`, { align: 'center' });
    doc.moveDown(1.5);

    // Separator line
    doc.strokeColor('#F3D7FF').lineWidth(1.5).moveTo(30, doc.y).lineTo(762, doc.y).stroke();
    doc.moveDown(1);

    // Headers
    doc.fontSize(8).font('Helvetica-Bold').fillColor('#333333');
    const tableY = doc.y;
    doc.text('Order ID', 30, tableY, { width: 85 });
    doc.text('Customer Name', 120, tableY, { width: 100 });
    doc.text('Contact Detail', 225, tableY, { width: 130 });
    doc.text('Item/Doll Request', 360, tableY, { width: 110 });
    doc.text('Status', 475, tableY, { width: 85 });
    doc.text('Payment Status', 565, tableY, { width: 75 });
    doc.text('Amount (LKR)', 645, tableY, { width: 60, align: 'right' });
    doc.text('Created Date', 710, tableY, { width: 55, align: 'right' });

    doc.strokeColor('#F3D7FF').lineWidth(0.5).moveTo(30, tableY + 12).lineTo(762, tableY + 12).stroke();
    doc.moveDown(0.8);

    doc.font('Helvetica').fillColor('#333333');

    orders.forEach((order) => {
      // Check if page overflow
      if (doc.y > 500) {
        doc.addPage({ margin: 30, layout: 'landscape' });
        // Repeat headers
        doc.fontSize(8).font('Helvetica-Bold').fillColor('#333333');
        const headerY = doc.y;
        doc.text('Order ID', 30, headerY, { width: 85 });
        doc.text('Customer Name', 120, headerY, { width: 100 });
        doc.text('Contact Detail', 225, headerY, { width: 130 });
        doc.text('Item/Doll Request', 360, headerY, { width: 110 });
        doc.text('Status', 475, headerY, { width: 85 });
        doc.text('Payment Status', 565, headerY, { width: 75 });
        doc.text('Amount (LKR)', 645, headerY, { width: 60, align: 'right' });
        doc.text('Created Date', 710, headerY, { width: 55, align: 'right' });
        doc.strokeColor('#F3D7FF').lineWidth(0.5).moveTo(30, headerY + 12).lineTo(762, headerY + 12).stroke();
        doc.moveDown(0.8);
        doc.font('Helvetica').fillColor('#333333');
      }

      const rowY = doc.y;
      const user: any = order.userId || {};
      const customerName = user.name || order.customOrder?.whatsappNumber || 'N/A';
      const email = user.email || '';
      const phone = user.phone || order.customOrder?.whatsappNumber || '';
      const customTitle = order.customOrder?.dollType ? `Crochet Doll (${order.customOrder.dollType})` : 'Custom Doll';
      const quoteAmt = order.pricing?.totalPrice || 0;
      const paymentStatus = order.payment?.status || 'PENDING';
      const payType = order.payment?.paymentType || (order.payment?.stripeSessionId ? 'ONLINE' : 'N/A');

      doc.text(order.orderId.toUpperCase(), 30, rowY, { width: 85 });
      doc.text(customerName.substring(0, 20), 120, rowY, { width: 100 });
      doc.text(`${email.substring(0, 22)}\n${phone}`, 225, rowY, { width: 130 });
      doc.text(customTitle.substring(0, 22), 360, rowY, { width: 110 });
      doc.text(order.status.replace(/_/g, ' '), 475, rowY, { width: 85 });
      doc.text(`${paymentStatus} (${payType})`, 565, rowY, { width: 75 });
      doc.text(quoteAmt === 0 ? 'Awaiting' : quoteAmt.toLocaleString(), 645, rowY, { width: 60, align: 'right' });
      doc.text(new Date(order.createdAt).toLocaleDateString('en-GB'), 710, rowY, { width: 55, align: 'right' });

      doc.strokeColor('#F3D7FF/20').lineWidth(0.2).moveTo(30, doc.y + 4).lineTo(762, doc.y + 4).stroke();
      doc.moveDown(1.2);
    });

    // Page footer / totals
    const totalRevenue = orders.reduce((sum, o) => {
      const isPaid = o.payment?.status === 'PAID' || o.payment?.paymentStatus === 'PAID' || ['PAYMENT_COMPLETED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP', 'DISPATCHED', 'DELIVERED'].includes(o.status);
      return sum + (isPaid ? (o.pricing?.totalPrice || 0) : 0);
    }, 0);

    doc.moveDown(2);
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#9B4DE0');
    doc.text(`Total Orders: ${orders.length}   |   Total Paid Revenue: LKR ${totalRevenue.toLocaleString()}`, 30, doc.y, { align: 'right' });

    doc.end();
  } catch (error) {
    next(error);
  }
};

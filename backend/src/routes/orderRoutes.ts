import { Router } from 'express';
import { authenticate, isAdmin } from '../middleware/auth.js';
import { uploadReferenceImages } from '../middleware/upload.js';
import {
  createOrder,
  getMyOrders,
  getOrderDetails,
  payOrder,
  cancelOrder,
  verifyPayment,
  submitBankTransfer,
  downloadPaymentConfirmation,
} from '../controllers/orderController.js';
import { updateOrderStatus } from '../controllers/adminController.js';

const router = Router();

// Protect all routes under this router
router.use(authenticate as any);

router.post('/', uploadReferenceImages, createOrder as any);
router.get('/my', getMyOrders as any);
router.get('/:orderId', getOrderDetails as any);
router.post('/:orderId/pay', payOrder as any);
router.post('/:orderId/cancel', cancelOrder as any);
router.post('/:orderId/verify-payment', verifyPayment as any);
router.get('/:orderId/payment-confirmation/download', downloadPaymentConfirmation as any);
router.patch('/:orderId/status', isAdmin as any, updateOrderStatus as any);
router.patch('/:orderId/bank-transfer', submitBankTransfer as any);

export default router;

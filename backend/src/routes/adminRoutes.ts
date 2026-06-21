import { Router } from 'express';
import { authenticate, isAdmin } from '../middleware/auth.js';
import { uploadProgressPhotos } from '../middleware/upload.js';
import {
  getAllOrders,
  getAdminOrderDetails,
  sendQuote,
  rejectOrder,
  updateOrderStatus,
  dispatchOrder,
  addAdminNotes,
  uploadProgressPhotosController,
  getMonthlyIncome,
  getOrdersPdfReport,
} from '../controllers/adminController.js';

const router = Router();

// Protect all routes under this router with JWT authenticate + isAdmin check
router.use(authenticate as any);
router.use(isAdmin as any);

router.get('/orders', getAllOrders as any);
router.get('/orders/report/pdf', getOrdersPdfReport as any);
router.get('/orders/:orderId', getAdminOrderDetails as any);
router.get('/reports/monthly-income', getMonthlyIncome as any);
router.post('/orders/:orderId/quote', sendQuote as any);
router.post('/orders/:orderId/reject', rejectOrder as any);
router.patch('/orders/:orderId/status', updateOrderStatus as any);
router.post('/orders/:orderId/dispatch', dispatchOrder as any);
router.post('/orders/:orderId/notes', addAdminNotes as any);
router.post('/orders/:orderId/photos', uploadProgressPhotos, uploadProgressPhotosController as any);

export default router;

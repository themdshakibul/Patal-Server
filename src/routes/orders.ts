import { Router } from 'express';
import { createOrder, getMyOrders, getAllOrders, getOrderById, updateOrderStatus } from '../controllers/orderController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, createOrder);
router.get('/mine', authenticate, getMyOrders);
router.get('/all', authenticate, getAllOrders);
router.get('/:id', authenticate, getOrderById);
router.put('/:id/status', authenticate, updateOrderStatus);

export default router;

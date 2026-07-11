import { Response } from 'express';
import { z } from 'zod';
import { Order } from '../models/Order';
import { Item } from '../models/Item';
import { AuthRequest } from '../middleware/auth';

const orderItemSchema = z.object({
  item: z.string(),
  quantity: z.number().int().min(1),
});

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1),
  recipientName: z.string().min(1),
  recipientAddress: z.string().min(1),
  recipientPhone: z.string().optional(),
  giftMessage: z.string().optional(),
  wrapType: z.string().optional(),
  deliveryDate: z.string().transform((s) => new Date(s)),
  orderType: z.enum(['instant', 'custom']),
  isPreOrder: z.boolean().default(false),
});

export async function createOrder(req: AuthRequest, res: Response) {
  const data = createOrderSchema.parse(req.body);

  // Server-side price recalculation — never trust client prices
  let total = 0;
  for (const orderItem of data.items) {
    const item = await Item.findById(orderItem.item);
    if (!item) {
      res.status(400).json({ message: `Item ${orderItem.item} not found` });
      return;
    }
    total += item.price * orderItem.quantity;
  }

  const order = await Order.create({
    ...data,
    user: req.userId,
    total,
  });

  res.status(201).json({ order });
}

export async function getMyOrders(req: AuthRequest, res: Response) {
  const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json({ orders });
}

export async function getAllOrders(req: AuthRequest, res: Response) {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ orders });
}

export async function getOrderById(req: AuthRequest, res: Response) {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404).json({ message: 'Order not found' });
    return;
  }
  res.json({ order });
}

export async function updateOrderStatus(req: AuthRequest, res: Response) {
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!order) {
    res.status(404).json({ message: 'Order not found' });
    return;
  }
  res.json({ order });
}

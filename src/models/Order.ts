import mongoose, { Document, Schema } from 'mongoose';

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'delivered' | 'cancelled';
export type OrderType = 'instant' | 'custom';

export interface IOrderItem {
  item: mongoose.Types.ObjectId;
  quantity: number;
}

export interface IOrder extends Document {
  user: mongoose.Types.ObjectId;
  items: IOrderItem[];
  recipientName: string;
  recipientAddress: string;
  recipientPhone?: string;
  giftMessage?: string;
  wrapType?: string;
  deliveryDate: Date;
  orderType: OrderType;
  isPreOrder: boolean;
  total: number;
  status: OrderStatus;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    item: { type: Schema.Types.ObjectId, ref: 'Item', required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    recipientName: { type: String, required: true, trim: true },
    recipientAddress: { type: String, required: true, trim: true },
    recipientPhone: { type: String, trim: true },
    giftMessage: { type: String, trim: true },
    wrapType: { type: String, trim: true },
    deliveryDate: { type: Date, required: true },
    orderType: { type: String, enum: ['instant', 'custom'], required: true },
    isPreOrder: { type: Boolean, default: false },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['pending', 'confirmed', 'preparing', 'delivered', 'cancelled'], default: 'pending' },
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', orderSchema);

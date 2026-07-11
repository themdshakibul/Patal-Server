import mongoose, { Document, Schema } from 'mongoose';

export type Occasion = 'birthday' | 'apology' | 'sympathy' | 'love' | 'congratulations' | 'anniversary' | 'thanks';
export type Origin = 'local' | 'imported';

export interface IItem extends Document {
  name: string;
  description: string;
  price: number;
  images: string[];
  occasion: Occasion[];
  origin: Origin;
  category: 'flower' | 'bouquet';
  stock: number;
  createdBy: mongoose.Types.ObjectId;
}

const itemSchema = new Schema<IItem>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    images: [{ type: String }],
    occasion: [{ type: String, enum: ['birthday', 'apology', 'sympathy', 'love', 'congratulations', 'anniversary', 'thanks'] }],
    origin: { type: String, enum: ['local', 'imported'], required: true },
    category: { type: String, enum: ['flower', 'bouquet'], required: true },
    stock: { type: Number, default: 0, min: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const Item = mongoose.model<IItem>('Item', itemSchema);

import { Response } from 'express';
import { z } from 'zod';
import { Item } from '../models/Item';
import { AuthRequest } from '../middleware/auth';

const itemSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().min(1),
  price: z.number().min(0),
  images: z.array(z.string()).optional(),
  occasion: z.array(z.enum(['birthday', 'apology', 'sympathy', 'love', 'congratulations', 'anniversary', 'thanks'])).optional(),
  origin: z.enum(['local', 'imported']),
  category: z.enum(['flower', 'bouquet']),
  stock: z.number().int().min(0).optional(),
});

export async function createItem(req: AuthRequest, res: Response) {
  const data = itemSchema.parse(req.body);
  const item = await Item.create({ ...data, createdBy: req.userId });
  res.status(201).json({ item });
}

export async function getItems(req: AuthRequest, res: Response) {
  const { occasion, origin, category, search, sort, page = '1', limit = '20', minPrice, maxPrice } = req.query;

  const filter: Record<string, unknown> = {};
  if (occasion) filter.occasion = occasion;
  if (origin) filter.origin = origin;
  if (category) filter.category = category;
  if (search) filter.name = { $regex: search, $options: 'i' };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) (filter.price as Record<string, number>).$gte = parseFloat(minPrice as string);
    if (maxPrice) (filter.price as Record<string, number>).$lte = parseFloat(maxPrice as string);
  }

  let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  else if (sort === 'price_desc') sortOption = { price: -1 };
  else if (sort === 'name') sortOption = { name: 1 };

  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const items = await Item.find(filter).sort(sortOption).skip(skip).limit(parseInt(limit as string));
  const total = await Item.countDocuments(filter);

  res.json({ items, total, page: parseInt(page as string), totalPages: Math.ceil(total / parseInt(limit as string)) });
}

export async function getItem(req: AuthRequest, res: Response) {
  const item = await Item.findById(req.params.id);
  if (!item) {
    res.status(404).json({ message: 'Item not found' });
    return;
  }
  res.json({ item });
}

export async function updateItem(req: AuthRequest, res: Response) {
  const item = await Item.findOneAndUpdate(
    { _id: req.params.id, createdBy: req.userId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!item) {
    res.status(404).json({ message: 'Item not found or unauthorized' });
    return;
  }
  res.json({ item });
}

export async function deleteItem(req: AuthRequest, res: Response) {
  const item = await Item.findOneAndDelete({ _id: req.params.id, createdBy: req.userId });
  if (!item) {
    res.status(404).json({ message: 'Item not found or unauthorized' });
    return;
  }
  res.json({ message: 'Item deleted' });
}

export async function getMyItems(req: AuthRequest, res: Response) {
  const items = await Item.find({ createdBy: req.userId });
  res.json({ items });
}

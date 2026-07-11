import { Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User, IUser } from '../models/User';
import { env } from '../config/env';
import { AuthRequest } from '../middleware/auth';

const registerSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function generateToken(userId: string) {
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: '7d' });
}

function sanitizeUser(user: IUser) {
  return { _id: user._id, name: user.name, email: user.email, phone: user.phone, memberSince: user.memberSince };
}

export async function register(req: AuthRequest, res: Response) {
  const data = registerSchema.parse(req.body);

  const existing = await User.findOne({ email: data.email });
  if (existing) {
    res.status(400).json({ message: 'Email already registered' });
    return;
  }

  const user = await User.create(data);
  const token = generateToken(String(user._id));

  res.status(201).json({ token, user: sanitizeUser(user) });
}

export async function login(req: AuthRequest, res: Response) {
  const data = loginSchema.parse(req.body);

  const user = await User.findOne({ email: data.email });
  if (!user || !(await user.comparePassword(data.password))) {
    res.status(401).json({ message: 'Invalid email or password' });
    return;
  }

  const token = generateToken(String(user._id));
  res.json({ token, user: sanitizeUser(user) });
}

export async function getProfile(req: AuthRequest, res: Response) {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json({ user: sanitizeUser(user) });
}

const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

export async function updateProfile(req: AuthRequest, res: Response) {
  const data = updateProfileSchema.parse(req.body);
  const user = await User.findByIdAndUpdate(req.userId, data, { new: true, runValidators: true });
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json({ user: sanitizeUser(user) });
}

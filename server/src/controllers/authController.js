import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.email().trim().toLowerCase().max(120),
  password: z.string().min(8).max(72)
});
const loginSchema = z.object({
  email: z.email().trim().toLowerCase().max(120),
  password: z.string().min(1).max(72)
});

function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(userId),
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}

export const register = asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Please check your details.' });

  const { name, email, password } = parsed.data;
  const existing = await User.exists({ email });
  if (existing) return res.status(409).json({ message: 'An account with that email already exists.' });

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hashedPassword });
  return res.status(201).json({
    data: {
      token: createToken(user._id),
      user: { id: user._id, name: user.name, email: user.email }
    }
  });
});

export const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Enter a valid email and password.' });

  const user = await User.findOne({ email: parsed.data.email }).select('+password');
  const valid = user ? await bcrypt.compare(parsed.data.password, user.password) : false;
  if (!valid) return res.status(401).json({ message: 'Incorrect email or password.' });

  return res.json({
    data: {
      token: createToken(user._id),
      user: { id: user._id, name: user.name, email: user.email }
    }
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('name email createdAt');
  if (!user) return res.status(404).json({ message: 'Account not found.' });
  return res.json({ data: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt } });
});

import { Response } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import Developer from '../models/Developer.js';
import { AuthRequest, UserRole } from '../types/index.js';

const signToken = (id: string): string =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as any,
  });

const USER_ROLES: UserRole[] = ['sales', 'developer'];
const generatePassword = (): string => crypto.randomBytes(6).toString('hex');

export const login = async (req: AuthRequest, res: Response): Promise<void> => {
  const { email, password } = req.body as { email: string; password: string };
  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required' });
    return;
  }

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    res.status(401).json({ message: 'Invalid email or password' });
    return;
  }

  const token = signToken(user._id.toString());
  res.json({ token, user });
};

export const me = async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({ user: req.user });
};

export const createUser = async (req: AuthRequest, res: Response): Promise<void> => {
  const { name, email, password, role, jobTitle, skills, experienceYears, bio } = req.body as {
    name: string;
    email: string;
    password?: string;
    role: UserRole;
    jobTitle?: string;
    skills?: string[];
    experienceYears?: number;
    bio?: string;
  };

  if (!name || !email || !role) {
    res.status(400).json({ message: 'name, email and role are required' });
    return;
  }

  if (!USER_ROLES.includes(role)) {
    res.status(400).json({ message: 'Invalid role' });
    return;
  }

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(409).json({ message: 'Email already in use' });
    return;
  }

  const generatedPassword = password?.trim() || generatePassword();
  const user = await User.create({ name, email, password: generatedPassword, role });

  if (role === 'developer') {
    await Developer.create({
      userId: user._id,
      jobTitle: jobTitle ?? 'Software Developer',
      skills: skills ?? [],
      experienceYears: experienceYears ?? 0,
      bio: bio ?? '',
    });
  }

  res.status(201).json({
    user,
    credentials: { email: user.email, password: generatedPassword },
  });
};

export const listSalesUsers = async (_req: AuthRequest, res: Response): Promise<void> => {
  const users = await User.find({ role: 'sales' }).select('-password');
  res.json(users);
};

import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AuthRequest } from '../types/index.js';

export const protect = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string };
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const requireSales = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user?.role !== 'sales') {
    res.status(403).json({ message: 'Sales access required' });
    return;
  }
  next();
};

export const requireDeveloper = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user?.role !== 'developer') {
    res.status(403).json({ message: 'Developer access required' });
    return;
  }
  next();
};

import { Response } from 'express';
import jwt from 'jsonwebtoken';
import Developer, { AVAILABILITY_STATUSES } from '../models/Developer.js';
import User from '../models/User.js';
import { AuthRequest, AvailabilityStatus } from '../types/index.js';

const signToken = (id: string): string =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as any,
  });

export const getDevelopers = async (req: AuthRequest, res: Response): Promise<void> => {
  const { availability, skill } = req.query as { availability?: string; skill?: string };
  const filter: Record<string, unknown> = {};
  if (availability) filter.availability = availability;
  if (skill) filter.skills = { $regex: skill, $options: 'i' };

  const devs = await Developer.find(filter).populate('userId', 'name email');
  res.json(devs);
};

export const getDeveloper = async (req: AuthRequest, res: Response): Promise<void> => {
  const dev = await Developer.findById(req.params.id).populate('userId', 'name email');
  if (!dev) {
    res.status(404).json({ message: 'Developer not found' });
    return;
  }
  res.json(dev);
};

export const getMyProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  const dev = await Developer.findOne({ userId: req.user!._id }).populate('userId', 'name email');
  if (!dev) {
    res.status(404).json({ message: 'Developer profile not found' });
    return;
  }
  res.json(dev);
};

export const createDeveloper = async (req: AuthRequest, res: Response): Promise<void> => {
  const { name, email, password, jobTitle, skills, experienceYears, bio } = req.body as {
    name: string;
    email: string;
    password?: string;
    jobTitle?: string;
    skills?: string[];
    experienceYears?: number;
    bio?: string;
  };

  if (!name || !email) {
    res.status(400).json({ message: 'Name and email are required' });
    return;
  }

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(409).json({ message: 'Email already in use' });
    return;
  }

  const generatedPassword = password || Math.random().toString(36).slice(-10);

  const user = await User.create({ name, email, password: generatedPassword, role: 'developer' });

  const dev = await Developer.create({
    userId: user._id,
    jobTitle: jobTitle ?? 'Software Developer',
    skills: skills ?? [],
    experienceYears: experienceYears ?? 0,
    bio: bio ?? '',
  });

  await dev.populate('userId', 'name email');

  const token = signToken(user._id.toString());
  res.status(201).json({
    developer: dev,
    credentials: { email, password: generatedPassword, token },
  });
};

export const updateAvailability = async (req: AuthRequest, res: Response): Promise<void> => {
  const { availability, availableFrom } = req.body as {
    availability: AvailabilityStatus;
    availableFrom?: string;
  };

  if (!AVAILABILITY_STATUSES.includes(availability)) {
    res.status(400).json({ message: 'Invalid availability status' });
    return;
  }

  const devId = req.params.id;

  if (req.user!.role === 'developer') {
    const myDev = await Developer.findOne({ userId: req.user!._id });
    if (!myDev) {
      res.status(404).json({ message: 'Profile not found' });
      return;
    }
    if (myDev._id.toString() !== devId) {
      res.status(403).json({ message: "Cannot update another developer's profile" });
      return;
    }
  }

  const dev = await Developer.findByIdAndUpdate(
    devId,
    { availability, availableFrom: availableFrom ?? null },
    { new: true }
  ).populate('userId', 'name email');

  if (!dev) {
    res.status(404).json({ message: 'Developer not found' });
    return;
  }
  res.json(dev);
};

export const updateDeveloper = async (req: AuthRequest, res: Response): Promise<void> => {
  const { jobTitle, skills, experienceYears, bio, availability, availableFrom } = req.body as {
    jobTitle?: string;
    skills?: string[];
    experienceYears?: number;
    bio?: string;
    availability?: AvailabilityStatus;
    availableFrom?: string;
  };

  const dev = await Developer.findByIdAndUpdate(
    req.params.id,
    { jobTitle, skills, experienceYears, bio, availability, availableFrom },
    { new: true, runValidators: true }
  ).populate('userId', 'name email');

  if (!dev) {
    res.status(404).json({ message: 'Developer not found' });
    return;
  }
  res.json(dev);
};

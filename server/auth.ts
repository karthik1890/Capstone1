import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { readDB } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'studymate_dev_secret_key_change_in_prod';
export interface AuthPayload { userId: string; email: string; }
export interface AuthenticatedRequest extends Request {
  user?: { _id: string; username: string; email: string; bio: string; createdAt: string };
}
export function signToken(payload: AuthPayload): string { return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' }); }
export function verifyToken(token: string): AuthPayload { return jwt.verify(token, JWT_SECRET) as AuthPayload; }

export async function protect(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) { res.status(401).json({ message: 'Not authorized. Please log in to continue.' }); return; }
  try {
    const decoded = verifyToken(authHeader.split(' ')[1]);
    const db = await readDB();
    const user = db.users.find((u) => u._id === decoded.userId);
    if (!user) { res.status(401).json({ message: 'Account no longer exists.' }); return; }
    req.user = { _id: user._id, username: user.username, email: user.email, bio: user.bio, createdAt: user.createdAt };
    next();
  } catch (error) { console.error('Authentication middleware error:', error); res.status(401).json({ message: 'Invalid or expired session token. Please log in again.' }); }
}

export async function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    try {
      const decoded = verifyToken(authHeader.split(' ')[1]);
      const db = await readDB();
      const user = db.users.find((u) => u._id === decoded.userId);
      if (user) req.user = { _id: user._id, username: user.username, email: user.email, bio: user.bio, createdAt: user.createdAt };
    } catch { /* optional authentication: continue as guest */ }
  }
  next();
}

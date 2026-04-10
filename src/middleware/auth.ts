import UserModel from '../models/UserModel.js';
import jwt from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'everBound_auth_secret';

interface AuthenticatedRequest extends Request {
  user?: any;
}

export default async function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer')) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized or token missing.',
    });
  }

  const token = authHeader.split(' ')[1];

  // to Verify the token
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { id: string };
    const user = await UserModel.findById(payload.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found!',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error(error);
    return res.status(401).json({
      success: false,
      message: 'Token invalid or expired.',
    });
  }
}

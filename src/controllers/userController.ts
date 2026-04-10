import UserModel from '../models/UserModel.js';
import validator from 'validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'everBound_auth_secret';
const TOKEN_EXPIRE = process.env.TOKEN_EXPIRE || '24h';

const createToken = (userId: string) => {
  return jwt.sign({ id: userId }, JWT_SECRET, {
    expiresIn: TOKEN_EXPIRE as jwt.SignOptions['expiresIn'],
  });
};

// Register a user
export async function registerUser(req: Request, res: Response) {
  const { name, email, password, mobile } = req.body;
  if (!name || !email || !password || !mobile) {
    return res.status(400).json({
      success: false,
      message: 'All Fields are required.',
    });
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'invalid Email',
    });
  }
  if (!validator.isMobilePhone(mobile)) {
    return res.status(400).json({
      success: false,
      message: 'invalid Email',
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'Password must be atleast of 8 Character',
    });
  }

  

  try {
    if (await UserModel.findOne({ $or: [{ email }, { mobile }] })) {
      return res.status(409).json({
        success: false,
        message: 'User already present',
      });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await UserModel.create({ name, email, mobile, password: hashed });
    const token = createToken(user._id.toString());
    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, mobile: user.mobile },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
    });
  }
}

// Login a User
export async function loginUser(req: Request, res: Response) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Both fields are required',
    });
  }

  try {
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or Password',
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = createToken(user._id.toString());
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
    });
  }
}

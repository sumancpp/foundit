import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
});

/**
 * Register a new user account and return a JWT.
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body ?? {};

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Use at least 8 characters' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const token = signToken(user._id);
    return res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    return next(err);
  }
};

/**
 * Authenticate an existing user by email and password and return a JWT.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(401).json({ message: 'Email or password is wrong' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Email or password is wrong' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email or password is wrong' });
    }

    const token = signToken(user._id);
    return res.status(200).json({ token, user: formatUser(user) });
  } catch (err) {
    return next(err);
  }
};

/**
 * Return the currently authenticated user's profile.
 */
export const me = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ user: formatUser(user) });
  } catch (err) {
    return next(err);
  }
};

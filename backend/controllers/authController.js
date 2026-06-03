import User from '../models/User.js';
import Analytics from '../models/Analytics.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

export const register = async (req, res) => {
  try {
    const { restaurantName, ownerName, email, password } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ restaurantName, ownerName, email, password });
    await Analytics.create({ restaurantId: user._id });

    res.status(201).json({
      token: generateToken(user._id),
      user: { id: user._id, restaurantName, ownerName, email }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.comparePassword(password))) {
      res.json({
        token: generateToken(user._id),
        user: { id: user._id, restaurantName: user.restaurantName, ownerName: user.ownerName, email: user.email }
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
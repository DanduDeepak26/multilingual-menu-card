import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';

import { register, login } from './controllers/authController.js';
import { getMenuByRestaurant, createMenuItem, updateMenuItem, deleteMenuItem } from './controllers/menuController.js';
import { trackView, getAnalytics } from './controllers/analyticsController.js';
import { protect } from './middleware/auth.js';

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Production CORS Security Filter Configuration
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173', // Default local Vite dev port
  process.env.FRONTEND_URL  // Dynamically populated later via your Vercel deployment link
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow server-to-server requests or local script executions with no origin header
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS Security Policy'));
    }
  },
  credentials: true
}));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Storage Disk Storage Configuration engine setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// API Routing Strategy Mapping
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);

app.get('/api/menu/:restaurantId', getMenuByRestaurant);
app.post('/api/menu', protect, upload.single('image'), createMenuItem);
app.put('/api/menu/:id', protect, upload.single('image'), updateMenuItem);
app.delete('/api/menu/:id', protect, deleteMenuItem);

app.post('/api/analytics/view', trackView);
app.get('/api/analytics/:restaurantId', protect, getAnalytics);

// DB Handshake & Core Application Boot Engine
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`Database connected. Server running on port ${PORT}`)))
  .catch(err => console.error(err));
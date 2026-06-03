import mongoose from 'mongoose';

const localizedString = {
  en: { type: String, required: true },
  hi: { type: String, default: '' },
  te: { type: String, default: '' },
  ta: { type: String, default: '' },
  kn: { type: String, default: '' },
  ml: { type: String, default: '' }
};

const menuItemSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: localizedString,
  description: localizedString,
  category: { type: String, required: true, enum: ['Starters', 'Main Course', 'Desserts', 'Beverages'] },
  price: { type: Number, required: true },
  image: { type: String, default: '' },
  availability: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('MenuItem', menuItemSchema);
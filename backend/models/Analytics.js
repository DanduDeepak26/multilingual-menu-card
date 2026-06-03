import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  menuViews: { type: Number, default: 0 },
  languageSelected: {
    en: { type: Number, default: 0 },
    hi: { type: Number, default: 0 },
    te: { type: Number, default: 0 },
    ta: { type: Number, default: 0 },
    kn: { type: Number, default: 0 },
    ml: { type: Number, default: 0 }
  },
  viewedItems: [{
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
    views: { type: Number, default: 0 }
  }]
}, { timestamps: true });

export default mongoose.model('Analytics', analyticsSchema);
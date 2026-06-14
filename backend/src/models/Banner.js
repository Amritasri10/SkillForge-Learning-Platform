import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '' },
    imageUrl: { type: String, required: true },
    linkType: {
      type: String,
      enum: ['course', 'batch', 'live', 'external', 'none'],
      default: 'none',
    },
    linkId: { type: String, default: '' },
    linkUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    targetAudience: {
      type: String,
      enum: ['all', 'students', 'premium'],
      default: 'all',
    },
    startDate: { type: Date },
    endDate: { type: Date },
    clickCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Banner', bannerSchema);

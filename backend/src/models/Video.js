import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    videoUrl: { type: String, required: true },
    duration: { type: Number, default: 0 },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: String, default: '' },
    topic: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isFree: { type: Boolean, default: false },
    isLive: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    tags: [String],
    notes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Note' }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Video', videoSchema);

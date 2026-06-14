import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    fileUrl: { type: String, required: true },
    fileType: { type: String, enum: ['pdf', 'doc', 'ppt', 'image'], default: 'pdf' },
    fileSize: { type: Number, default: 0 },
    thumbnail: { type: String, default: '' },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    video: { type: mongoose.Schema.Types.ObjectId, ref: 'Video' },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: String, default: '' },
    topic: { type: String, default: '' },
    isFree: { type: Boolean, default: false },
    downloads: { type: Number, default: 0 },
    tags: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Note', noteSchema);

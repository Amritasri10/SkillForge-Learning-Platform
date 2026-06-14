import mongoose from 'mongoose';

const replySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  isInstructor: { type: Boolean, default: false },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
});

const doubtSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    video: { type: mongoose.Schema.Types.ObjectId, ref: 'Video' },
    subject: { type: String, default: '' },
    topic: { type: String, default: '' },
    status: { type: String, enum: ['open', 'answered', 'closed'], default: 'open' },
    replies: [replySchema],
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    tags: [String],
    isResolved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Doubt', doubtSchema);

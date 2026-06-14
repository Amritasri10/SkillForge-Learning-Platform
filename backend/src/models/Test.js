import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctOption: { type: Number, required: true },
  explanation: { type: String, default: '' },
  marks: { type: Number, default: 1 },
  negativeMarks: { type: Number, default: 0.25 },
  subject: { type: String, default: '' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  imageUrl: { type: String, default: '' },
});

const testSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['practice', 'mock', 'sectional', 'previous-year', 'live'],
      default: 'practice',
    },
    subject: { type: String, default: '' },
    questions: [questionSchema],
    totalQuestions: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    duration: { type: Number, default: 60 },
    passingMarks: { type: Number, default: 0 },
    isFree: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    scheduledAt: { type: Date },
    instructions: [String],
    attempts: { type: Number, default: 0 },
    tags: [String],
  },
  { timestamps: true }
);

export default mongoose.model('Test', testSchema);

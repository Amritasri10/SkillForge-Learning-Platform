import mongoose from 'mongoose';

const testAttemptSchema = new mongoose.Schema(
  {
    test: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    answers: [
      {
        questionIndex: Number,
        selectedOption: Number,
        isCorrect: Boolean,
        marksObtained: Number,
        timeTaken: Number,
      },
    ],
    score: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    rank: { type: Number, default: 0 },
    timeTaken: { type: Number, default: 0 },
    attempted: { type: Number, default: 0 },
    correct: { type: Number, default: 0 },
    incorrect: { type: Number, default: 0 },
    skipped: { type: Number, default: 0 },
    status: { type: String, enum: ['in-progress', 'submitted', 'evaluated'], default: 'submitted' },
    submittedAt: { type: Date, default: Date.now },
    subjectWise: [
      {
        subject: String,
        attempted: Number,
        correct: Number,
        score: Number,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('TestAttempt', testAttemptSchema);

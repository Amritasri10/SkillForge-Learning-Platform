import mongoose from 'mongoose';

const batchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    description: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    startDate: { type: Date },
    endDate: { type: Date },
    schedule: [
      {
        day: { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
        time: String,
        subject: String,
      },
    ],
    subjects: [String],
    enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    maxStudents: { type: Number, default: 1000 },
    isActive: { type: Boolean, default: true },
    price: { type: Number, default: 0 },
    discountPrice: { type: Number, default: 0 },
    isFree: { type: Boolean, default: false },
    language: { type: String, default: 'Hindi' },
    category: { type: String },
    tags: [String],
  },
  { timestamps: true }
);

export default mongoose.model('Batch', batchSchema);

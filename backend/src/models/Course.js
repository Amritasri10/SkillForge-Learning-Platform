import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    thumbnail: { type: String, default: '' },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true, trim: true },
    language: { type: String, default: 'Hindi' },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },

    price: { type: Number, default: 0 },
    discountPrice: { type: Number, default: 0 },
    isFree: { type: Boolean, default: false },

    batches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Batch' }],
    totalVideos: { type: Number, default: 0 },
    totalDuration: { type: Number, default: 0 },
    totalNotes: { type: Number, default: 0 },
    totalTests: { type: Number, default: 0 },

    enrolledStudents: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    reviews: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: Number,
        comment: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],

    hasLiveClasses: { type: Boolean, default: false },
    hasRecordedVideos: { type: Boolean, default: true },
    hasNotes: { type: Boolean, default: true },
    hasTests: { type: Boolean, default: true },
    hasDoubtSupport: { type: Boolean, default: true },

    validityDays: { type: Number, default: 365 },
    isActive: { type: Boolean, default: true },
    tags: [String],
    highlights: [String],
    syllabus: [{ title: String, topics: [String] }],
  },
  { timestamps: true }
);

courseSchema.index({ title: 1, category: 1 });

export default mongoose.model('Course', courseSchema);

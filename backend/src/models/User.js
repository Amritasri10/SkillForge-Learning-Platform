import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['student', 'instructor', 'admin'], default: 'student' },
    avatar: { type: String, default: '' },
    bio: { type: String, default: '' },

    enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    enrolledBatches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Batch' }],
    completedVideos: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Video' }],
    testAttempts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'TestAttempt' }],
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Video' }],
    watchHistory: [
      {
        video: { type: mongoose.Schema.Types.ObjectId, ref: 'Video' },
        watchedAt: { type: Date, default: Date.now },
        progress: { type: Number, default: 0 },
      },
    ],

    fcmToken: { type: String, default: '' },
    notificationsEnabled: { type: Boolean, default: true },

    isVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpiry: { type: Date },
    resetPasswordToken: { type: String },
    resetPasswordExpiry: { type: Date },

    isPremium: { type: Boolean, default: false },
    premiumExpiry: { type: Date },

    totalWatchTime: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    lastActiveDate: { type: Date },
    points: { type: Number, default: 0 },
    rank: { type: String, default: 'Beginner' },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);

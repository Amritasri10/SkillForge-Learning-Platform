import mongoose from 'mongoose';

const liveClassSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    subject: { type: String, default: '' },
    topic: { type: String, default: '' },
    thumbnail: { type: String, default: '' },

    scheduledAt: { type: Date, required: true },
    duration: { type: Number, default: 60 },
    status: {
      type: String,
      enum: ['scheduled', 'live', 'ended', 'cancelled'],
      default: 'scheduled',
    },

    streamKey: { type: String, default: '' },
    streamUrl: { type: String, default: '' },
    recordingUrl: { type: String, default: '' },
    roomId: { type: String, unique: true },

    registeredStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    attendees: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        joinedAt: Date,
        leftAt: Date,
      },
    ],
    maxViewers: { type: Number, default: 0 },
    currentViewers: { type: Number, default: 0 },

    chatEnabled: { type: Boolean, default: true },
    isFree: { type: Boolean, default: false },
    isRecorded: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('LiveClass', liveClassSchema);

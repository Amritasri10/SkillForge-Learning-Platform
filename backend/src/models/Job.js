import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    company: { type: String, required: true },
    companyLogo: { type: String, default: '' },
    location: { type: String, required: true },
    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'remote'],
      default: 'full-time',
    },
    category: {
      type: String,
      required: true,
      enum: ['IT & Software', 'Marketing', 'Finance', 'Healthcare', 'Education', 'Engineering', 'Sales', 'Design', 'HR', 'Other'],
    },
    salaryMin: { type: Number, default: 0 },
    salaryMax: { type: Number, default: 0 },
    salaryType: { type: String, enum: ['monthly', 'yearly', 'hourly'], default: 'monthly' },
    requirements: [String],
    skills: [String],
    experience: { type: String, default: 'Fresher' },
    education: { type: String, default: 'Any' },
    deadline: { type: Date },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    applicationsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', description: 'text', company: 'text', location: 'text' });

export default mongoose.model('Job', jobSchema);

import User from '../models/User.js';
import Course from '../models/Course.js';
import Batch from '../models/Batch.js';
import Video from '../models/Video.js';
import Note from '../models/Note.js';
import Test from '../models/Test.js';
import TestAttempt from '../models/TestAttempt.js';
import LiveClass from '../models/LiveClass.js';
import Doubt from '../models/Doubt.js';
import Payment from '../models/Payment.js';
import Notification from '../models/Notification.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers, totalStudents, totalInstructors, totalCourses, totalBatches,
      totalVideos, totalNotes, totalTests, totalLiveClasses, totalDoubts,
      pendingDoubts, totalPayments, revenueData, recentUsers, recentPayments, liveNow,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'instructor' }),
      Course.countDocuments({ isActive: true }),
      Batch.countDocuments({ isActive: true }),
      Video.countDocuments({ isActive: true }),
      Note.countDocuments({ isActive: true }),
      Test.countDocuments({ isActive: true }),
      LiveClass.countDocuments(),
      Doubt.countDocuments(),
      Doubt.countDocuments({ status: { $in: ['open', 'pending'] } }),
      Payment.countDocuments({ status: 'success' }),
      Payment.aggregate([{ $match: { status: 'success' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      User.find().select('name email role createdAt avatar').sort({ createdAt: -1 }).limit(5),
      Payment.find({ status: 'success' })
        .populate('student', 'name email').populate('course', 'title').populate('batch', 'name')
        .sort({ createdAt: -1 }).limit(5),
      LiveClass.find({ status: 'live' }).populate('instructor', 'name').populate('batch', 'name').limit(5),
    ]);
    return sendSuccess(res, 200, 'Admin dashboard data', {
      stats: {
        totalUsers, totalStudents, totalInstructors, totalCourses, totalBatches,
        totalVideos, totalNotes, totalTests, totalLiveClasses, totalDoubts,
        pendingDoubts, totalPayments, totalRevenue: revenueData[0]?.total || 0,
      },
      recentUsers, recentPayments, liveNow,
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getStudentDashboard = async (req, res) => {
  try {
    const userId = req.user._id;
    const [user, upcomingLiveClasses, recentTests, unreadNotifications] = await Promise.all([
      User.findById(userId).select('-password')
        .populate('enrolledCourses', 'title thumbnail category totalVideos')
        .populate('enrolledBatches', 'name thumbnail schedule'),
      LiveClass.find({ status: { $in: ['scheduled', 'live'] }, batch: { $in: req.user.enrolledBatches || [] } })
        .populate('instructor', 'name avatar').sort({ scheduledAt: 1 }).limit(5),
      TestAttempt.find({ student: userId }).populate('test', 'title totalMarks').sort({ createdAt: -1 }).limit(5),
      Notification.countDocuments({ recipient: userId, isRead: false }),
    ]);
    const today = new Date();
    const lastActive = user.lastActiveDate;
    let streak = user.streak;
    if (lastActive) {
      const diffDays = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) streak += 1;
      else if (diffDays > 1) streak = 0;
    }
    await User.findByIdAndUpdate(userId, { lastActiveDate: today, streak });
    return sendSuccess(res, 200, 'Dashboard data', {
      user: { ...user.toObject(), streak },
      stats: {
        enrolledCourses: user.enrolledCourses.length, enrolledBatches: user.enrolledBatches.length,
        videosCompleted: user.completedVideos.length, testsAttempted: user.testAttempts.length,
        totalPoints: user.points, streak, unreadNotifications,
      },
      upcomingLiveClasses, recentTests,
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

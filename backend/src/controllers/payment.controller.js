import Razorpay from 'razorpay';
import crypto from 'crypto';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Batch from '../models/Batch.js';
import { sendSuccess, sendError } from '../utils/response.js';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_key',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'rzp_test_secret',
});

// ─── Helper: enroll student in course/batch ───────────────────────────────────
const enrollStudent = async (userId, courseId, batchId) => {
  const updateData = { $addToSet: {} };
  if (courseId) {
    updateData.$addToSet.enrolledCourses = courseId;
    await Course.findByIdAndUpdate(courseId, { $inc: { enrolledStudents: 1 } });
  }
  if (batchId) {
    updateData.$addToSet.enrolledBatches = batchId;
    await Batch.findByIdAndUpdate(batchId, { $addToSet: { enrolledStudents: userId } });
  }
  if (Object.keys(updateData.$addToSet).length > 0) {
    await User.findByIdAndUpdate(userId, updateData);
  }
};

// @POST /api/payments/enroll-free  — free course/batch enrollment
export const enrollFree = async (req, res) => {
  try {
    const { courseId, batchId } = req.body;
    if (!courseId && !batchId) return sendError(res, 400, 'courseId or batchId required');

    // Verify it's actually free
    if (courseId) {
      const course = await Course.findById(courseId);
      if (!course) return sendError(res, 404, 'Course not found');
      if (!course.isFree && course.price > 0) return sendError(res, 400, 'This course is not free');
    }
    if (batchId) {
      const batch = await Batch.findById(batchId);
      if (!batch) return sendError(res, 404, 'Batch not found');
      if (!batch.isFree && batch.price > 0) return sendError(res, 400, 'This batch is not free');
    }

    // Check already enrolled
    const user = await User.findById(req.user._id);
    if (courseId && user.enrolledCourses.map(String).includes(String(courseId))) {
      return sendSuccess(res, 200, 'Already enrolled');
    }
    if (batchId && user.enrolledBatches.map(String).includes(String(batchId))) {
      return sendSuccess(res, 200, 'Already enrolled');
    }

    // Create free payment record
    await Payment.create({
      student: req.user._id,
      course: courseId || undefined,
      batch: batchId || undefined,
      amount: 0,
      status: 'success',
      paymentMethod: 'free',
      paidAt: new Date(),
    });

    await enrollStudent(req.user._id, courseId, batchId);

    return sendSuccess(res, 200, 'Enrolled successfully!');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

// @POST /api/payments/create-order
export const createOrder = async (req, res) => {
  try {
    const { courseId, batchId, amount } = req.body;
    if (!amount || amount <= 0) return sendError(res, 400, 'Invalid amount');

    const options = {
      amount: Math.round(amount * 100), // paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
      notes: {
        courseId: courseId || '',
        batchId: batchId || '',
        userId: req.user._id.toString(),
      },
    };

    const order = await razorpay.orders.create(options);

    await Payment.create({
      student: req.user._id,
      course: courseId || undefined,
      batch: batchId || undefined,
      amount,
      razorpayOrderId: order.id,
      receipt: options.receipt,
      status: 'pending',
    });

    return sendSuccess(res, 200, 'Order created', {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

// @POST /api/payments/verify
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId, batchId } = req.body;

    // Verify Razorpay signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'rzp_test_secret')
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return sendError(res, 400, 'Payment verification failed. Invalid signature.');
    }

    // Update payment record
    await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: 'success',
        paidAt: new Date(),
      }
    );

    await enrollStudent(req.user._id, courseId, batchId);

    return sendSuccess(res, 200, 'Payment verified. Enrollment successful!', {
      paymentId: razorpay_payment_id,
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

// @GET /api/payments/history
export const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ student: req.user._id })
      .populate('course', 'title thumbnail')
      .populate('batch', 'name thumbnail')
      .sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Payment history', { payments });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

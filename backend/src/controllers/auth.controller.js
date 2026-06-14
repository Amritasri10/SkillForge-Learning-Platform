import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const register = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || !email || !password) return sendError(res, 400, 'Name, email and password are required');
    const existing = await User.findOne({ email });
    if (existing) return sendError(res, 400, 'Email already registered');
    const user = await User.create({ name, email, phone, password, role: role || 'student' });
    const token = generateToken(user._id);
    return sendSuccess(res, 201, 'Registration successful', {
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return sendError(res, 400, 'Email and password required');
    const user = await User.findOne({ email });
    if (!user) return sendError(res, 401, 'Invalid credentials');
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return sendError(res, 401, 'Invalid credentials');
    const token = generateToken(user._id);
    return sendSuccess(res, 200, 'Login successful', {
      token,
      user: {
        _id: user._id, name: user.name, email: user.email, phone: user.phone,
        role: user.role, avatar: user.avatar, isPremium: user.isPremium,
        enrolledCourses: user.enrolledCourses, enrolledBatches: user.enrolledBatches,
        points: user.points, streak: user.streak,
      },
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('enrolledCourses', 'title thumbnail category')
      .populate('enrolledBatches', 'name thumbnail');
    return sendSuccess(res, 200, 'User fetched', { user });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await User.findOneAndUpdate({ phone }, { otp, otpExpiry }, { upsert: false });
    console.log(`OTP for ${phone}: ${otp}`);
    return sendSuccess(res, 200, 'OTP sent successfully');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    const user = await User.findOne({ phone, otp, otpExpiry: { $gt: Date.now() } });
    if (!user) return sendError(res, 400, 'Invalid or expired OTP');
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();
    const token = generateToken(user._id);
    return sendSuccess(res, 200, 'OTP verified', { token, user });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return sendError(res, 404, 'No user with this email');
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordToken = otp;
    user.resetPasswordExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    console.log(`Reset OTP for ${email}: ${otp}`);
    return sendSuccess(res, 200, 'Reset OTP sent to email');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email, resetPasswordToken: otp, resetPasswordExpiry: { $gt: Date.now() } });
    if (!user) return sendError(res, 400, 'Invalid or expired OTP');
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();
    return sendSuccess(res, 200, 'Password reset successful');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return sendError(res, 400, 'Current password is incorrect');
    user.password = newPassword;
    await user.save();
    return sendSuccess(res, 200, 'Password changed successfully');
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

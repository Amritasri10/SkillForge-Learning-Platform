import Test from '../models/Test.js';
import TestAttempt from '../models/TestAttempt.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getTests = async (req, res) => {
  try {
    const { batchId, courseId, type, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };
    if (batchId) filter.batch = batchId;
    if (courseId) filter.course = courseId;
    if (type) filter.type = type;
    const tests = await Test.find(filter)
      .select('-questions.correctOption -questions.explanation')
      .populate('instructor', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Test.countDocuments(filter);
    return sendSuccess(res, 200, 'Tests fetched', { tests, total, page: Number(page) });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getTest = async (req, res) => {
  try {
    const test = await Test.findById(req.params.id)
      .select('-questions.correctOption -questions.explanation')
      .populate('instructor', 'name avatar');
    if (!test) return sendError(res, 404, 'Test not found');
    test.attempts += 1;
    await test.save();
    return sendSuccess(res, 200, 'Test fetched', { test });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const createTest = async (req, res) => {
  try {
    const { questions } = req.body;
    const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);
    const test = await Test.create({ ...req.body, instructor: req.user._id, totalQuestions: questions.length, totalMarks });
    return sendSuccess(res, 201, 'Test created', { test });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const submitTest = async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const test = await Test.findById(req.params.id);
    if (!test) return sendError(res, 404, 'Test not found');
    let score = 0, correct = 0, incorrect = 0, skipped = 0;
    const evaluatedAnswers = [];
    answers.forEach((ans) => {
      const question = test.questions[ans.questionIndex];
      if (!question) return;
      if (ans.selectedOption === -1 || ans.selectedOption === undefined) {
        skipped++;
        evaluatedAnswers.push({ ...ans, isCorrect: false, marksObtained: 0 });
      } else if (ans.selectedOption === question.correctOption) {
        correct++;
        score += question.marks || 1;
        evaluatedAnswers.push({ ...ans, isCorrect: true, marksObtained: question.marks || 1 });
      } else {
        incorrect++;
        const negMarks = question.negativeMarks || 0;
        score -= negMarks;
        evaluatedAnswers.push({ ...ans, isCorrect: false, marksObtained: -negMarks });
      }
    });
    const percentage = (score / test.totalMarks) * 100;
    const attempt = await TestAttempt.create({
      test: test._id, student: req.user._id, answers: evaluatedAnswers,
      score: Math.max(0, score), totalMarks: test.totalMarks,
      percentage: Math.max(0, percentage), timeTaken,
      attempted: answers.length, correct, incorrect, skipped, status: 'submitted',
    });
    await User.findByIdAndUpdate(req.user._id, {
      $push: { testAttempts: attempt._id },
      $inc: { points: Math.floor(score) },
    });
    return sendSuccess(res, 200, 'Test submitted', {
      attemptId: attempt._id, score: Math.max(0, score),
      totalMarks: test.totalMarks, percentage: Math.max(0, percentage),
      correct, incorrect, skipped,
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getTestResult = async (req, res) => {
  try {
    const attempt = await TestAttempt.findById(req.params.attemptId).populate('test');
    if (!attempt) return sendError(res, 404, 'Attempt not found');
    return sendSuccess(res, 200, 'Test result', { attempt, test: attempt.test.toObject() });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await TestAttempt.find({ test: req.params.id })
      .sort({ score: -1, timeTaken: 1 })
      .limit(50)
      .populate('student', 'name avatar');
    const ranked = leaderboard.map((entry, index) => ({
      rank: index + 1, student: entry.student,
      score: entry.score, percentage: entry.percentage, timeTaken: entry.timeTaken,
    }));
    return sendSuccess(res, 200, 'Leaderboard', { leaderboard: ranked });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

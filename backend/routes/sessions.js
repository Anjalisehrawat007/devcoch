import express from 'express';
import Session from '../models/Session.js';
import Question from '../models/Question.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { streamInterviewResponse, evaluateAnswer } from '../utils/claude.js';

const router = express.Router();

// Calculate ELO change
const calcEloChange = (score, difficulty, currentElo) => {
  const K = 32;
  const difficultyBonus = { Easy: 0.8, Medium: 1.0, Hard: 1.2 }[difficulty] || 1.0;
  const normalizedScore = score / 10;
  const expected = 1 / (1 + Math.pow(10, (1200 - currentElo) / 400));
  return Math.round(K * difficultyBonus * (normalizedScore - expected));
};

// Start a new session
router.post('/start', protect, async (req, res) => {
  try {
    const { questionId, difficulty, topic } = req.body;

    let question;
    if (questionId) {
      question = await Question.findById(questionId);
    } else {
      // Pick a random question matching criteria
      const query = {};
      if (difficulty) query.difficulty = difficulty;
      if (topic) query.topic = topic;
      const count = await Question.countDocuments(query);
      question = await Question.findOne(query).skip(Math.floor(Math.random() * count));
    }

    if (!question) return res.status(404).json({ message: 'No question found' });

    const session = await Session.create({
      userId: req.user._id,
      question: {
        id: question._id,
        title: question.title,
        difficulty: question.difficulty,
        topic: question.topic,
        company: question.company,
        description: question.description
      },
      messages: []
    });

    res.json({ session, question });
  } //catch (err) {
    //res.status(500).json({ message: err.message });
  //}
  catch (err) {
  console.error("COMPLETE SESSION ERROR:");
  console.error(err);
  res.status(500).json({ message: err.message });
}
});

// Stream AI response
router.post('/:id/message', protect, async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.status !== 'active') return res.status(400).json({ message: 'Session not active' });

    const { content } = req.body;

    // Add user message
    session.messages.push({ role: 'user', content });
    await session.save();

    // Stream AI response
    await streamInterviewResponse(session.messages, session.question, res);

    // Note: AI response is saved via /save-message after streaming completes
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ message: err.message });
  }
});

// Save assistant message after streaming
router.post('/:id/save-message', protect, async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const { content } = req.body;
    session.messages.push({ role: 'assistant', content });
    await session.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Complete session and get evaluation
router.post('/:id/complete', protect, async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const { duration, userAnswer } = req.body;

    // Get AI evaluation
    const evaluation = await evaluateAnswer(session.question, session.messages, userAnswer || '');

    // Calculate ELO change
    const eloChange = calcEloChange(evaluation.overall, session.question.difficulty, req.user.eloRating);

    // Update session
    session.evaluation = evaluation;
    session.status = 'completed';
    session.duration = duration;
    session.userAnswer = userAnswer;
    session.eloChange = eloChange;
    session.completedAt = new Date();
    await session.save();

    // Update user stats
    const user = await User.findById(req.user._id);
    user.eloRating = Math.max(0, user.eloRating + eloChange);
    user.totalSessions += 1;
    user.totalQuestions += 1;
    user.lastActive = new Date();

    // Update weak topics
    const topicScore = evaluation.overall;
    const topic = session.question.topic;
    const currentScore = user.weakTopics.get(topic) || 5;
    user.weakTopics.set(topic, parseFloat(((currentScore + topicScore) / 2).toFixed(1)));

    // Update streak
    const lastActive = new Date(user.lastActive);
    const today = new Date();
    const dayDiff = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));
    if (dayDiff <= 1) user.streak += 1;
    else user.streak = 1;

    await user.save();

    res.json({ evaluation, eloChange, newElo: user.eloRating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get session history
router.get('/', protect, async (req, res) => {
  try {
    const sessions = await Session.find({ userId: req.user._id, status: 'completed' })
      .sort({ completedAt: -1 })
      .limit(20)
      .select('-messages');
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single session
router.get('/:id', protect, async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;

import express from 'express';
import Session from '../models/Session.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const sessions = await Session.find({ userId: req.user._id, status: 'completed' })
      .sort({ completedAt: -1 })
      .limit(30)
      .select('evaluation question completedAt duration eloChange');

    const avgScore = sessions.length
      ? (sessions.reduce((sum, s) => sum + (s.evaluation?.overall || 0), 0) / sessions.length).toFixed(1)
      : 0;

    const topicPerformance = {};
    sessions.forEach(s => {
      const topic = s.question?.topic;
      if (!topicPerformance[topic]) topicPerformance[topic] = { total: 0, count: 0 };
      topicPerformance[topic].total += s.evaluation?.overall || 0;
      topicPerformance[topic].count += 1;
    });

    const topicAverages = Object.entries(topicPerformance).map(([topic, data]) => ({
      topic,
      avg: parseFloat((data.total / data.count).toFixed(1)),
      count: data.count
    }));

    const eloHistory = sessions
      .slice()
      .reverse()
      .map((s, i) => ({
        session: i + 1,
        elo: sessions.slice(sessions.length - 1 - i).reduce((acc, curr) => acc + (curr.eloChange || 0), 1000),
        date: s.completedAt,
        score: s.evaluation?.overall
      }));

    res.json({
      eloRating: user.eloRating,
      totalSessions: user.totalSessions,
      streak: user.streak,
      avgScore,
      topicAverages,
      eloHistory,
      recentSessions: sessions.slice(0, 10),
      weakTopics: Object.fromEntries(user.weakTopics || {})
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;

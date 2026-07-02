import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const evaluationSchema = new mongoose.Schema({
  correctness: { type: Number, min: 0, max: 10 },
  communication: { type: Number, min: 0, max: 10 },
  complexity: { type: Number, min: 0, max: 10 },
  overall: { type: Number, min: 0, max: 10 },
  strengths: [String],
  improvements: [String],
  optimalSolution: String,
  interviewerThought: String
});

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  question: {
    id: String,
    title: String,
    difficulty: String,
    topic: String,
    company: [String],
    description: String
  },
  messages: [messageSchema],
  evaluation: evaluationSchema,
  status: { type: String, enum: ['active', 'completed', 'abandoned'], default: 'active' },
  duration: Number, // in seconds
  userAnswer: String,
  eloChange: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  completedAt: Date
});

export default mongoose.model('Session', sessionSchema);

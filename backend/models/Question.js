import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  topic: { type: String, required: true },
  company: [String],
  type: { type: String, enum: ['DSA', 'System Design', 'Behavioral'], default: 'DSA' },
  optimalSolution: String,
  hints: [String],
  followUps: [String],
  timeComplexity: String,
  spaceComplexity: String
});

export default mongoose.model('Question', questionSchema);

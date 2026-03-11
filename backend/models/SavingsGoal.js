const mongoose = require('mongoose');

const savingsGoalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  targetAmount: { type: Number, required: true, min: 0 },
  currentAmount: { type: Number, default: 0, min: 0 },
  deadline: { type: Date },
  icon: { type: String, default: '🎯' },
  color: { type: String, default: '#6366f1' },
}, { timestamps: true });

module.exports = mongoose.model('SavingsGoal', savingsGoalSchema);

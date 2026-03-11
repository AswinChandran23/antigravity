const express = require('express');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');

const router = express.Router();

// GET /api/budgets — get current month's budget
router.get('/', auth, async (req, res) => {
  try {
    const { month, year } = req.query;
    const m = month ? parseInt(month) : new Date().getMonth() + 1;
    const y = year ? parseInt(year) : new Date().getFullYear();
    const budget = await Budget.findOne({ userId: req.userId, month: m, year: y });

    // Get actual spending for this month
    const startOfMonth = new Date(y, m - 1, 1);
    const endOfMonth = new Date(y, m, 0, 23, 59, 59);
    const spent = await Transaction.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(req.userId.toString()), type: 'expense', date: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } }
    ]);
    const totalSpent = spent.reduce((sum, s) => sum + s.total, 0);

    res.json({
      budget,
      spent: totalSpent,
      categorySpending: spent,
      remaining: budget ? budget.amount - totalSpent : 0,
      exceeded: budget ? totalSpent > budget.amount : false
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST /api/budgets
router.post('/', auth, async (req, res) => {
  try {
    const { month, year, amount, categories } = req.body;
    const m = month || new Date().getMonth() + 1;
    const y = year || new Date().getFullYear();

    let budget = await Budget.findOne({ userId: req.userId, month: m, year: y });
    if (budget) {
      budget.amount = amount;
      if (categories) budget.categories = categories;
      await budget.save();
    } else {
      budget = new Budget({ userId: req.userId, month: m, year: y, amount, categories: categories || [] });
      await budget.save();
    }
    res.status(201).json(budget);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT /api/budgets/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json(budget);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

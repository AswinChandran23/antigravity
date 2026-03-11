const express = require('express');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');

const router = express.Router();

// GET /api/export/csv
router.get('/csv', auth, async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;
    const query = { userId: req.userId };
    if (type) query.type = type;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    const transactions = await Transaction.find(query).sort({ date: -1 }).lean();
    const { Parser } = require('json2csv');
    const fields = ['type', 'category', 'amount', 'description', 'date'];
    const parser = new Parser({ fields });
    const csv = parser.parse(transactions.map(t => ({
      type: t.type, category: t.category, amount: t.amount,
      description: t.description, date: new Date(t.date).toLocaleDateString()
    })));
    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', 'attachment; filename=transactions.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/export/pdf
router.get('/pdf', auth, async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;
    const query = { userId: req.userId };
    if (type) query.type = type;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    const transactions = await Transaction.find(query).sort({ date: -1 }).lean();

    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margin: 50 });
    res.header('Content-Type', 'application/pdf');
    res.header('Content-Disposition', 'attachment; filename=transactions.pdf');
    doc.pipe(res);

    doc.fontSize(20).text('Smart Money Manager — Transaction Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown(2);

    // Table header
    const tableTop = doc.y;
    doc.fontSize(10).font('Helvetica-Bold');
    doc.text('Date', 50, tableTop, { width: 80 });
    doc.text('Type', 130, tableTop, { width: 60 });
    doc.text('Category', 190, tableTop, { width: 90 });
    doc.text('Amount', 280, tableTop, { width: 80 });
    doc.text('Description', 360, tableTop, { width: 180 });
    doc.moveDown();
    doc.font('Helvetica');

    transactions.forEach(t => {
      const y = doc.y;
      if (y > 700) { doc.addPage(); }
      doc.fontSize(9);
      doc.text(new Date(t.date).toLocaleDateString(), 50, doc.y, { width: 80 });
      const curY = doc.y - 11;
      doc.text(t.type, 130, curY, { width: 60 });
      doc.text(t.category, 190, curY, { width: 90 });
      doc.text(`$${t.amount.toFixed(2)}`, 280, curY, { width: 80 });
      doc.text(t.description || '-', 360, curY, { width: 180 });
    });

    doc.end();
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

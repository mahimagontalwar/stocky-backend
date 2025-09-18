const express = require('express');
const router = express.Router();
const { User, RewardEvent, LedgerEntry, StockPrice } = require('./models');
const { v4: uuidv4 } = require('uuid');
const mongoose = require('mongoose'); 
// Helper: latest price
async function getLatestPrice(stockSymbol) {
  const priceDoc = await StockPrice.findOne({ stockSymbol }).sort({ fetchedAt: -1 });
  return priceDoc ? priceDoc.priceInr : null;
}

// POST /reward
router.post('/reward', async (req, res) => {
  const { userId, stockSymbol, shares, rewardType, timestamp, eventId } = req.body;

  try {
    // Check for duplicate
    const exists = await RewardEvent.findOne({ eventId });
    if (exists) return res.status(400).json({ success: false, message: 'Duplicate event' });

    const reward = await RewardEvent.create({
      eventId,
      userId,
      stockSymbol,
      shares,
      rewardType,
      timestamp
    });

    // Compute INR value
    let price = await getLatestPrice(stockSymbol);
    if (!price) price = Math.random() * 3000 + 500;
    const inrAmount = shares * price;
    const fees = inrAmount * 0.005;
    const totalCost = inrAmount + fees;

    const ledger = await LedgerEntry.create({
      userId,
      stockSymbol,
      shares,
      inrAmount,
      feesInr: fees,
      totalCostInr: totalCost,
      entryType: 'reward',
      relatedEventId: reward._id,
      timestamp
    });

    res.json({ success: true, message: 'Reward recorded', ledgerEntryId: ledger._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /today-stocks/:userId
router.get('/today-stocks/:userId', async (req, res) => {
  const { userId } = req.params;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const stocks = await RewardEvent.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), timestamp: { $gte: today, $lt: tomorrow } } },
    { $group: { _id: "$stockSymbol", totalShares: { $sum: "$shares" } } }
  ]);

  res.json({ userId, date: today.toISOString().split('T')[0], stocks: stocks.map(s => ({ stockSymbol: s._id, shares: s.totalShares })) });
});

// GET /historical-inr/:userId
router.get('/historical-inr/:userId', async (req, res) => {
  const { userId } = req.params;

  const historical = await LedgerEntry.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } }, inrValue: { $sum: "$totalCostInr" } } },
    { $sort: { "_id": -1 } }
  ]);

  res.json({ userId, historical: historical.map(h => ({ date: h._id, inrValue: h.inrValue })) });
});

// GET /stats/:userId
router.get('/stats/:userId', async (req, res) => {
  const { userId } = req.params;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const todaySharesAgg = await RewardEvent.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), timestamp: { $gte: today, $lt: tomorrow } } },
    { $group: { _id: "$stockSymbol", shares: { $sum: "$shares" } } }
  ]);

  const portfolioAgg = await LedgerEntry.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: null, total: { $sum: "$totalCostInr" } } }
  ]);

  const todayShares = {};
  todaySharesAgg.forEach(s => { todayShares[s._id] = s.shares; });
  const portfolioValueInr = portfolioAgg[0] ? portfolioAgg[0].total : 0;

  res.json({ userId, todayShares, portfolioValueInr });
});

// GET /portfolio/:userId
router.get('/portfolio/:userId', async (req, res) => {
  const { userId } = req.params;
  const holdings = await LedgerEntry.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: "$stockSymbol", shares: { $sum: "$shares" } } }
  ]);

  let totalValue = 0;
  const portfolio = [];
  for (let h of holdings) {
    let price = await getLatestPrice(h._id) || 0;
    let value = h.shares * price;
    totalValue += value;
    portfolio.push({ stockSymbol: h._id, shares: h.shares, currentPriceInr: price, inrValue: value });
  }

  res.json({ userId, portfolio, totalInrValue: totalValue });
});

module.exports = router;

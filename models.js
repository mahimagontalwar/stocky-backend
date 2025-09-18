const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  createdAt: { type: Date, default: Date.now }
});

const rewardEventSchema = new mongoose.Schema({
  eventId: { type: String, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  stockSymbol: String,
  shares: { type: Number }, // fractional allowed
  rewardType: String,
  timestamp: Date
});

const ledgerEntrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  stockSymbol: String,
  shares: Number,
  inrAmount: Number,
  feesInr: Number,
  totalCostInr: Number,
  entryType: String, // reward, adjustment, split
  relatedEventId: { type: mongoose.Schema.Types.ObjectId, ref: 'RewardEvent' },
  timestamp: Date
});

const stockPriceSchema = new mongoose.Schema({
  stockSymbol: String,
  priceInr: Number,
  fetchedAt: Date
});

const User = mongoose.model('User', userSchema);
const RewardEvent = mongoose.model('RewardEvent', rewardEventSchema);
const LedgerEntry = mongoose.model('LedgerEntry', ledgerEntrySchema);
const StockPrice = mongoose.model('StockPrice', stockPriceSchema);

module.exports = { User, RewardEvent, LedgerEntry, StockPrice };

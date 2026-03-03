const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  symbol: { type: String, required: true },
  side: { type: String, enum: ['BUY', 'SELL'], required: true },
  type: { type: String, enum: ['MARKET', 'LIMIT'], default: 'MARKET' },
  qty: { type: Number, required: true },
  limitPrice: Number,  // Required for LIMIT
  stopPrice: Number,   // For SL/TP
  status: { type: String, enum: ['PENDING', 'FILLED', 'CANCELLED'], default: 'PENDING' },
  filledPrice: Number,
  value: Number,
  pl: Number,  // P&L after fill
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);

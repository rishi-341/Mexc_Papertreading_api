const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema({
  portfolioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Portfolio', required: true },
  symbol: { type: String, required: true },  // e.g., BTCUSDT
  side: { type: String, enum: ['BUY', 'SELL'], required: true },
  qty: { type: Number, required: true },
  price: { type: Number, required: true },  // Live MEXC price at execution
  value: { type: Number, required: true },  // qty * price
  fee: { type: Number, default: 0.001 },    // Simulated 0.1% fee
  status: { type: String, enum: ['FILLED', 'PENDING'], default: 'FILLED' },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Trade', tradeSchema);

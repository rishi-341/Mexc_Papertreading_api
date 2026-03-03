const MEXCServices = require('../services/mexcService');
const cache = new Map();  // Simple in-memory cache (use Redis in prod)

exports.getPrice = async (req, res) => {
  const { symbol } = req.params;
  const cacheKey = `price_${symbol}`;

  if (cache.has(cacheKey)) {
    return res.json({ symbol: `${symbol}USDT`, price: cache.get(cacheKey), timestamp: new Date().toISOString() });
  }

  try {
    const price = await MEXCServices.getLivePrice(symbol);
    cache.set(cacheKey, price);
    setTimeout(() => cache.delete(cacheKey), 30000);  // Expire in 30s
    res.json({ symbol: `${symbol}USDT`, price, timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPrices = async (req, res) => {
  const { symbols } = req.query;  // e.g., ?symbols=BTC,ETH
  const symArray = symbols ? symbols.split(',') : ['BTC'];
  const prices = {};

  for (const sym of symArray) {
    prices[sym] = await MEXCServices.getLivePrice(sym);
  }
  res.json(prices);
};

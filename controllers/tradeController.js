const Order = require('../models/Order');
const Portfolio = require('../models/Portfolio');
const MEXCServices = require('../services/mexcService');

exports.placeOrder = async (req, res) => {
  try {
    const { userId, symbol, side, qty, type = 'MARKET', limitPrice } = req.body;
    if (!userId || !symbol || !side || !qty) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    if (type === 'LIMIT' && !limitPrice) {
      return res.status(400).json({ error: 'limitPrice required for LIMIT orders' });
    }

    let portfolio = await Portfolio.findOne({ userId });
    if (!portfolio) {
      portfolio = new Portfolio({ userId });
      await portfolio.save();
    }

    const currentPrice = await MEXCServices.getLivePrice(symbol);
    const estimatedCost = qty * (type === 'LIMIT' ? limitPrice : currentPrice);
    
    if (side === 'BUY' && portfolio.balance < estimatedCost) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }
    
    if (side === 'SELL') {
      const assetKey = symbol.includes('USDT') ? symbol : `${symbol}USDT`;
      const availQty = portfolio.assets.get(assetKey) || 0;
      if (availQty < qty) {
        return res.status(400).json({ error: 'Insufficient asset balance' });
      }
    }

    const order = new Order({ userId, symbol, side, type, qty, limitPrice });
    await order.save();
    
    portfolio.orders.push(order._id);
    await portfolio.save();

    if (type === 'MARKET') {
      await exports.checkAndFill(order._id, currentPrice);
      await order.reload();
    }

    res.json({ success: true, orderId: order._id, status: order.status, price: currentPrice });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.checkAndFill = async (orderId, currentPrice = null) => {
  const order = await Order.findById(orderId);
  if (!order || order.status !== 'PENDING') return;

  currentPrice = currentPrice || await MEXCServices.getLivePrice(order.symbol);
  let shouldFill = false;

  if (order.type === 'MARKET') {
    shouldFill = true;
  } else if (order.type === 'LIMIT') {
    if (order.side === 'BUY' && currentPrice <= order.limitPrice) shouldFill = true;
    if (order.side === 'SELL' && currentPrice >= order.limitPrice) shouldFill = true;
  }

  if (shouldFill) {
    const portfolio = await Portfolio.findOne({ userId: order.userId });
    if (!portfolio) return;

    const value = order.qty * currentPrice;
    const assetKey = order.symbol.includes('USDT') ? order.symbol : `${order.symbol}USDT`;

    if (order.side === 'BUY') {
      portfolio.balance -= value;
      portfolio.assets.set(assetKey, (portfolio.assets.get(assetKey) || 0) + order.qty);
    } else {
      const availQty = portfolio.assets.get(assetKey) || 0;
      if (availQty < order.qty) return;
      portfolio.balance += value;
      portfolio.assets.set(assetKey, availQty - order.qty);
    }

    order.status = 'FILLED';
    order.filledPrice = currentPrice;
    order.value = value;
    await order.save();
    await portfolio.save();
  }
};

exports.getBalance = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log("getBalance : " + userId);
    let portfolio = await Portfolio.findOne({ userId });
    if (!portfolio) {
      portfolio = new Portfolio({ userId });
      await portfolio.save();
    }
    res.json({ userId, balance: portfolio.balance, assets: Object.fromEntries(portfolio.assets) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.query;
    const filter = { userId };
    if (status) filter.status = status;
    const orders = await Order.find(filter).sort({ timestamp: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.status !== 'PENDING') return res.status(400).json({ error: 'Cannot cancel filled order' });
    order.status = 'CANCELLED';
    await order.save();
    res.json({ success: true, orderId, status: 'CANCELLED' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPortfolio = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log("Portfolio : "+ userId);
    let portfolio = await Portfolio.findOne({ userId }).populate('orders');
    if (!portfolio) {
      portfolio = new Portfolio({ userId });
      await portfolio.save();
    }
    const openOrders = portfolio.orders.filter(o => o.status === 'PENDING');
    const filledOrders = portfolio.orders.filter(o => o.status === 'FILLED');
    res.json({
      userId,
      balance: portfolio.balance,
      assets: Object.fromEntries(portfolio.assets),
      openOrders,
      totalOrders: portfolio.orders.length,
      filledOrders: filledOrders.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

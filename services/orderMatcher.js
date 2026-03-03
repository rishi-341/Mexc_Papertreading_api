const Order = require('../models/Order');
const tradeController = require('../controllers/tradeController');

let intervalId = null;

const startMatcher = () => {
  if (intervalId) return;
  
  intervalId = setInterval(async () => {
    try {
      const pending = await Order.find({ status: 'PENDING' });
      for (const order of pending) {
        await tradeController.checkAndFill(order._id);
      }
    } catch (error) {
      console.error('Order matching error:', error);
    }
  }, 1000);  // Exactly 1000ms = 1/second
  
  console.log('🚀 Order matcher started - 500ms intervals (2x/second)');
};

const stopMatcher = () => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    console.log('🛑 Order matcher stopped');
  }
};

module.exports = { startMatcher, stopMatcher };

const express = require('express');
const router = express.Router();
const tradeController = require('../controllers/tradeController');

router.post('/order', tradeController.placeOrder);
router.get('/balance/:userId', tradeController.getBalance);
router.get('/orders/:userId', tradeController.getOrders);
router.delete('/order/:orderId', tradeController.cancelOrder);
router.get('/portfolio/:userId', tradeController.getPortfolio);

module.exports = router;

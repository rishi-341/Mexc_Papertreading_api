const express = require('express');
const router = express.Router();
const priceController = require('../controllers/priceController');

// GET /api/prices/:symbol  e.g., /BTC
router.get('/:symbol', priceController.getPrice);

// GET /api/prices?symbols=BTC,ETH
router.get('/', priceController.getPrices);

module.exports = router;

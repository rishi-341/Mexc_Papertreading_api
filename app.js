require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const priceRoutes = require('./routes/prices');
const tradeRoutes = require('./routes/trades');
const { startMatcher } = require('./services/orderMatcher');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

// DB connect
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/paper_trading')
  .then(() => {
    console.log('✅ MongoDB connected');
    startMatcher();
  })
  .catch(err => console.error('MongoDB error:', err));

// Routes
app.use('/api/prices', priceRoutes);
app.use('/api/trades', tradeRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port http://localhost:${PORT}/`));

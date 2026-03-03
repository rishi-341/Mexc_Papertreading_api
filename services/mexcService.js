const axios = require('axios');

class MEXCServices {
  static baseURL = 'https://api.mexc.com';

  static async getLivePrice(symbol) {
    try {
      const formattedSymbol = symbol.includes('USDT') ? symbol : `${symbol}USDT`;
      const { data } = await axios.get(`${this.baseURL}/api/v3/ticker/price`, {
        params: { symbol: formattedSymbol }
      });
      return parseFloat(data.price);
    } catch (error) {
      throw new Error(`MEXC price fetch failed: ${error.message}`);
    }
  }

  // WebSocket for live updates (use ws library)
  static connectWS(symbols) {
    // Implement subscription to spot@ticker for live ticks
  }
}

module.exports = MEXCServices;

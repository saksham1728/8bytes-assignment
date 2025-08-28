const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');

// GET /api/stocks/prices - Get current market prices for all stocks
router.get('/prices', stockController.getCurrentPrices);

// GET /api/stocks/prices/:symbol - Get current price for specific stock
router.get('/prices/:symbol', stockController.getStockPrice);

// GET /api/stocks/financials/:symbol - Get financial metrics for specific stock
router.get('/financials/:symbol', stockController.getFinancialMetrics);

// POST /api/stocks/batch-prices - Get prices for multiple stocks
router.post('/batch-prices', stockController.getCurrentPrices);

// PUT /api/stocks/update-prices - Update stock prices and return updated portfolio
router.put('/update-prices', stockController.updateStockPrices);

// PUT /api/stocks/update-financials - Update financial metrics
router.put('/update-financials', stockController.updateFinancialMetrics);

// GET /api/stocks/updated-portfolio - Get portfolio with latest prices and financials
router.get('/updated-portfolio', stockController.getUpdatedPortfolio);

// GET /api/stocks/market-indices - Get market indices data (NIFTY, SENSEX, etc.)
router.get('/market-indices', stockController.getMarketIndices);

// GET /api/stocks/data/:symbol - Get comprehensive stock data (price + financials + market data)
router.get('/data/:symbol', stockController.getStockData);

module.exports = router;
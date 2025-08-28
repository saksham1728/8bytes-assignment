const express = require('express');
const router = express.Router();
const portfolioController = require('../controllers/portfolioController');

// GET /api/portfolio - Get complete portfolio data (fast, cached)
router.get('/', portfolioController.getPortfolio);

// GET /api/portfolio/realtime - Get portfolio with fresh real-time data (slower)
router.get('/realtime', portfolioController.getPortfolioWithRealTimeData);

// GET /api/portfolio/sectors - Get sector-wise data
router.get('/sectors', portfolioController.getSectorData);

module.exports = router;
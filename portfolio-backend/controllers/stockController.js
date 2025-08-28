const realMarketDataService = require("../services/realMarketDataService");
const { portfolioInstance } = require("./portfolioController");

// Get current price for a specific stock
const getStockPrice = async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({
        success: false,
        error: "Symbol parameter is required",
      });
    }

    const stockData = await realMarketDataService.getStockData(symbol);
    const price = stockData.price;

    res.json({
      success: true,
      data: {
        symbol,
        price,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error(`Error fetching price for ${req.params.symbol}:`, error);
    res.status(500).json({
      success: false,
      error: `Failed to fetch stock price from API: ${error.message}`,
      timestamp: new Date().toISOString(),
    });
  }
};

const updateStockPrices = async (req, res) => {
  try {
    const symbols = portfolioInstance.stocks.map((stock) => stock.exchange);

    console.log("Updating prices for symbols:", symbols);

    // Fetch current prices using real market data service
    const { results: marketData, errors: priceErrors } =
      await realMarketDataService.getBatchStockData(symbols);

    // Update portfolio with new prices
    const updatedStocks = [];
    const updateErrors = [];

    for (const stock of portfolioInstance.stocks) {
      try {
        const stockData = marketData[stock.exchange];
        const newPrice = stockData?.price;
        if (newPrice) {
          portfolioInstance.updateStock(stock.id, newPrice);
          updatedStocks.push({
            id: stock.id,
            symbol: stock.exchange,
            particulars: stock.particulars,
            oldCMP: stock.cmp,
            newCMP: newPrice,
            presentValue: stock.presentValue,
            gainLoss: stock.gainLoss,
            gainLossPercentage: stock.gainLossPercentage,
          });
        } else {
          updateErrors.push({
            symbol: stock.exchange,
            error: priceErrors[stock.exchange] || "Price not available",
          });
        }
      } catch (error) {
        updateErrors.push({
          symbol: stock.exchange,
          error: error.message,
        });
      }
    }

    res.json({
      success: true,
      data: {
        updatedStocks,
        portfolioSummary: {
          totalInvestment: portfolioInstance.totalInvestment,
          totalPresentValue: portfolioInstance.totalPresentValue,
          totalGainLoss: portfolioInstance.totalGainLoss,
          lastUpdated: portfolioInstance.lastUpdated,
        },
        errors: updateErrors.length > 0 ? updateErrors : null,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error updating stock prices:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update stock prices",
      timestamp: new Date().toISOString(),
    });
  }
};

const updateFinancialMetrics = async (req, res) => {
  try {
    const symbols = portfolioInstance.stocks.map((stock) => stock.exchange);

    console.log("Updating financial metrics for symbols:", symbols);

    // Fetch comprehensive market data including financial metrics
    const { results: marketData, errors: marketErrors } =
      await realMarketDataService.getBatchStockData(symbols);

    // Update portfolio with new financial data
    const updatedStocks = [];
    const updateErrors = [];

    for (const stock of portfolioInstance.stocks) {
      try {
        const stockData = marketData[stock.exchange];
        if (
          stockData &&
          (stockData.peRatio !== null || stockData.marketCap !== null)
        ) {
          stock.updateFinancialData(stockData.peRatio, stockData.marketCap);
          updatedStocks.push({
            id: stock.id,
            symbol: stock.exchange,
            particulars: stock.particulars,
            peRatio: stockData.peRatio,
            marketCap: stockData.marketCap,
          });
        } else {
          updateErrors.push({
            symbol: stock.exchange,
            error:
              marketErrors[stock.exchange] || "Financial data not available",
          });
        }
      } catch (error) {
        updateErrors.push({
          symbol: stock.exchange,
          error: error.message,
        });
      }
    }

    res.json({
      success: true,
      data: {
        updatedStocks,
        errors: updateErrors.length > 0 ? updateErrors : null,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error updating financial metrics:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update financial metrics",
      timestamp: new Date().toISOString(),
    });
  }
};

const getCurrentPrices = async (req, res) => {
  try {
    const symbols = req.query.symbols
      ? req.query.symbols.split(",")
      : portfolioInstance.stocks.map((stock) => stock.exchange);

    console.log("Fetching current prices for:", symbols);

    // Use the new real market data service with SerpApi and Yahoo Finance 2
    const { results, errors } = await realMarketDataService.getBatchStockData(
      symbols
    );

    // Extract just the prices for backward compatibility
    const prices = {};
    Object.keys(results).forEach((symbol) => {
      if (results[symbol] && results[symbol].price) {
        prices[symbol] = results[symbol].price;
      }
    });

    res.json({
      success: true,
      data: {
        prices,
        marketData: results, // Include full market data with real API sources
        errors: Object.keys(errors).length > 0 ? errors : null,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching current prices:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch current prices",
      timestamp: new Date().toISOString(),
    });
  }
};

const getFinancialMetrics = async (req, res) => {
  try {
    const symbols = req.query.symbols
      ? req.query.symbols.split(",")
      : portfolioInstance.stocks.map((stock) => stock.exchange);

    const { results: marketData, errors } =
      await realMarketDataService.getBatchStockData(symbols);

    // Extract financial metrics from market data
    const financials = {};
    Object.keys(marketData).forEach((symbol) => {
      const data = marketData[symbol];
      if (data) {
        financials[symbol] = {
          peRatio: data.peRatio,
          marketCap: data.marketCap,
          bookValue: data.bookValue,
          priceToBook: data.priceToBook,
          debtToEquity: data.debtToEquity,
          profitMargin: data.profitMargin,
          revenueGrowth: data.revenueGrowth,
        };
      }
    });

    res.json({
      success: true,
      data: {
        financials,
        errors: Object.keys(errors).length > 0 ? errors : null,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching financial metrics:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch financial metrics",
      timestamp: new Date().toISOString(),
    });
  }
};

const getUpdatedPortfolio = async (req, res) => {
  try {
    // Update both prices and financial metrics using enhanced market data service
    const symbols = portfolioInstance.stocks.map((stock) => stock.exchange);

    console.log("Getting updated portfolio for symbols:", symbols);

    // Fetch comprehensive market data
    const { results: marketData, errors } =
      await realMarketDataService.getBatchStockData(symbols);

    // Update portfolio with new data
    for (const stock of portfolioInstance.stocks) {
      const stockData = marketData[stock.exchange];

      if (stockData && stockData.price) {
        portfolioInstance.updateStock(
          stock.id,
          stockData.price,
          stockData.peRatio,
          stockData.latestEarnings
        );
      }
    }

    // Return updated portfolio
    const portfolioData = portfolioInstance.toJSON();

    res.json({
      success: true,
      data: portfolioData,
      marketData: marketData, // Include full market data
      errors: Object.keys(errors).length > 0 ? errors : null,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error getting updated portfolio:", error);
    res.status(500).json({
      success: false,
      error: "Failed to get updated portfolio",
      timestamp: new Date().toISOString(),
    });
  }
};

// Get market indices data
const getMarketIndices = async (_req, res) => {
  try {
    console.log("Fetching market indices data using real APIs");

    const indicesData = await realMarketDataService.getMarketIndices();

    res.json({
      success: true,
      data: indicesData,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching market indices:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch market indices",
      timestamp: new Date().toISOString(),
    });
  }
};

// Get comprehensive stock data (price + financials + market data)
const getStockData = async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({
        success: false,
        error: "Symbol parameter is required",
      });
    }

    console.log(`Fetching comprehensive data for ${symbol} using real APIs`);

    const stockData = await realMarketDataService.getStockData(symbol);

    res.json({
      success: true,
      data: stockData,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error(`Error fetching data for ${req.params.symbol}:`, error);
    res.status(500).json({
      success: false,
      error: `Failed to fetch stock data from API: ${error.message}`,
      timestamp: new Date().toISOString(),
    });
  }
};

module.exports = {
  updateStockPrices,
  updateFinancialMetrics,
  getCurrentPrices,
  getStockPrice,
  getFinancialMetrics,
  getUpdatedPortfolio,
  getMarketIndices,
  getStockData,
};

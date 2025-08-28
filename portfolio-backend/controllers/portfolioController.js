const Portfolio = require("../models/Portfolio");
const sampleStocks = require("../data/sampleData");
const {
  validateStockData,
  calculatePortfolioSummary,
} = require("../utils/calculations");
const realMarketDataService = require("../services/realMarketDataService");

// Create portfolio instance with sample data
let portfolioInstance = new Portfolio(sampleStocks);

const getPortfolio = async (req, res) => {
  try {
    // Get current portfolio data immediately with proper fallback values
    const portfolioData = portfolioInstance.toJSON();

    // Set proper fallback values to avoid "Loading..." states
    portfolioData.stocks = portfolioData.stocks.map((stock) => ({
      ...stock,
      peRatio: stock.peRatio || null, // Will show N/A instead of Loading
      latestEarnings: stock.latestEarnings || stock.pat, // Use PAT as earnings fallback
    }));

    // Return data immediately for fast response
    res.json({
      success: true,
      data: portfolioData,
      timestamp: new Date().toISOString(),
    });

    // Update with real-time prices in background (don't await)
    const symbols = portfolioData.stocks.map((stock) => stock.exchange);
    console.log("Starting background update for symbols:", symbols);

    // Background update - don't block the response
    realMarketDataService.getBatchStockData(symbols)
      .then(({ results: stockData, errors }) => {
        // Update portfolio instance with real-time data
        portfolioInstance.stocks = portfolioInstance.stocks.map((stock) => {
          const realTimeData = stockData[stock.exchange];

          if (realTimeData && realTimeData.price) {
            const newPrice = realTimeData.price;
            const presentValue = newPrice * stock.quantity;
            const gainLoss = presentValue - stock.investment;
            const gainLossPercentage = (gainLoss / stock.investment) * 100;

            return {
              ...stock,
              cmp: newPrice,
              presentValue,
              gainLoss,
              gainLossPercentage,
              // Add additional market data if available
              dayHigh: realTimeData.dayHigh || stock.dayHigh,
              dayLow: realTimeData.dayLow || stock.dayLow,
              volume: realTimeData.volume || stock.volume,
              previousClose: realTimeData.previousClose || stock.previousClose,
              change:
                realTimeData.change ||
                newPrice - (realTimeData.previousClose || stock.cmp),
              changePercent:
                realTimeData.changePercent ||
                ((newPrice - (realTimeData.previousClose || stock.cmp)) /
                  (realTimeData.previousClose || stock.cmp)) *
                  100,
              // Update financial metrics if available
              peRatio: realTimeData.peRatio || stock.peRatio,
              marketCap: realTimeData.marketCap || stock.marketCap,
              latestEarnings: realTimeData.latestEarnings || stock.latestEarnings || stock.pat,
              lastUpdated: realTimeData.lastUpdated || new Date().toISOString(),
            };
          }

          return {
            ...stock,
            peRatio: stock.peRatio || null,
            latestEarnings: stock.latestEarnings || stock.pat,
          };
        });

        // Recalculate portfolio totals
        portfolioInstance.totalPresentValue = portfolioInstance.stocks.reduce(
          (sum, stock) => sum + (stock.presentValue || stock.investment),
          0
        );
        portfolioInstance.totalGainLoss =
          portfolioInstance.totalPresentValue - portfolioInstance.totalInvestment;
        portfolioInstance.totalGainLossPercentage =
          (portfolioInstance.totalGainLoss / portfolioInstance.totalInvestment) * 100;

        // Update last updated timestamp
        portfolioInstance.lastUpdated = new Date().toISOString();

        // Log any errors but don't fail
        if (Object.keys(errors).length > 0) {
          console.warn("Some stocks failed to update:", errors);
        }

        console.log("Successfully updated portfolio with real-time data in background");
      })
      .catch((marketDataError) => {
        console.error(
          "Error fetching real-time market data in background:",
          marketDataError.message
        );
      });

  } catch (error) {
    console.error("Error fetching portfolio:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch portfolio data",
      timestamp: new Date().toISOString(),
    });
  }
};

const getPortfolioSummary = async (req, res) => {
  try {
    const summary = calculatePortfolioSummary(portfolioInstance.stocks);

    res.json({
      success: true,
      data: {
        summary,
        sectorCount: Object.keys(portfolioInstance.sectors).length,
        lastUpdated: portfolioInstance.lastUpdated,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching portfolio summary:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch portfolio summary",
      timestamp: new Date().toISOString(),
    });
  }
};

const getSectorData = async (req, res) => {
  try {
    const sectors = portfolioInstance.sectors;

    res.json({
      success: true,
      data: sectors,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching sector data:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch sector data",
      timestamp: new Date().toISOString(),
    });
  }
};

const addStock = async (req, res) => {
  try {
    const stockData = req.body;

    // Validate stock data
    validateStockData(stockData);

    // Create new stock and add to portfolio
    const Stock = require("../models/Stock");
    const newStock = new Stock({
      ...stockData,
      id: Date.now().toString(), // Simple ID generation
    });

    portfolioInstance.addStock(newStock);

    res.status(201).json({
      success: true,
      data: newStock,
      message: "Stock added successfully",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error adding stock:", error);
    res.status(400).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
};

const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { cmp, peRatio, latestEarnings } = req.body;

    const stock = portfolioInstance.stocks.find((s) => s.id === id);
    if (!stock) {
      return res.status(404).json({
        success: false,
        error: "Stock not found",
        timestamp: new Date().toISOString(),
      });
    }

    portfolioInstance.updateStock(id, cmp, peRatio, latestEarnings);

    res.json({
      success: true,
      data: stock,
      message: "Stock updated successfully",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error updating stock:", error);
    res.status(400).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
};

const deleteStock = async (req, res) => {
  try {
    const { id } = req.params;

    const stock = portfolioInstance.stocks.find((s) => s.id === id);
    if (!stock) {
      return res.status(404).json({
        success: false,
        error: "Stock not found",
        timestamp: new Date().toISOString(),
      });
    }

    portfolioInstance.removeStock(id);

    res.json({
      success: true,
      message: "Stock removed successfully",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error deleting stock:", error);
    res.status(400).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
};

// Get portfolio with fresh real-time data (may be slower)
const getPortfolioWithRealTimeData = async (req, res) => {
  try {
    // Get current portfolio data
    const portfolioData = portfolioInstance.toJSON();

    // Update with real-time prices
    const symbols = portfolioData.stocks.map((stock) => stock.exchange);
    console.log("Fetching real-time data for symbols:", symbols);

    try {
      // Get real-time prices for all stocks using enhanced real market data service
      const { results: stockData, errors } =
        await realMarketDataService.getBatchStockData(symbols);

      // Update portfolio with real-time data
      portfolioData.stocks = portfolioData.stocks.map((stock) => {
        const realTimeData = stockData[stock.exchange];

        if (realTimeData && realTimeData.price) {
          const newPrice = realTimeData.price;
          const presentValue = newPrice * stock.quantity;
          const gainLoss = presentValue - stock.investment;
          const gainLossPercentage = (gainLoss / stock.investment) * 100;

          return {
            ...stock,
            cmp: newPrice,
            presentValue,
            gainLoss,
            gainLossPercentage,
            // Add additional market data if available
            dayHigh: realTimeData.dayHigh || stock.dayHigh,
            dayLow: realTimeData.dayLow || stock.dayLow,
            volume: realTimeData.volume || stock.volume,
            previousClose: realTimeData.previousClose || stock.previousClose,
            change:
              realTimeData.change ||
              newPrice - (realTimeData.previousClose || stock.cmp),
            changePercent:
              realTimeData.changePercent ||
              ((newPrice - (realTimeData.previousClose || stock.cmp)) /
                (realTimeData.previousClose || stock.cmp)) *
                100,
            // Update financial metrics if available
            peRatio: realTimeData.peRatio || stock.peRatio,
            marketCap: realTimeData.marketCap || stock.marketCap,
            lastUpdated: realTimeData.lastUpdated || new Date().toISOString(),
          };
        }

        return stock;
      });

      // Recalculate portfolio totals
      portfolioData.totalPresentValue = portfolioData.stocks.reduce(
        (sum, stock) => sum + (stock.presentValue || stock.investment),
        0
      );
      portfolioData.totalGainLoss =
        portfolioData.totalPresentValue - portfolioData.totalInvestment;
      portfolioData.totalGainLossPercentage =
        (portfolioData.totalGainLoss / portfolioData.totalInvestment) * 100;

      // Update last updated timestamp
      portfolioData.lastUpdated = new Date().toISOString();

      // Log any errors but don't fail the request
      if (Object.keys(errors).length > 0) {
        console.warn("Some stocks failed to update:", errors);
      }

      console.log("Successfully updated portfolio with real-time data");
    } catch (marketDataError) {
      console.error(
        "Error fetching real-time market data:",
        marketDataError.message
      );
      console.log("Returning portfolio with cached/sample data");
    }

    res.json({
      success: true,
      data: portfolioData,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error fetching portfolio with real-time data:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch portfolio data",
      timestamp: new Date().toISOString(),
    });
  }
};

module.exports = {
  getPortfolio,
  getPortfolioSummary,
  getSectorData,
  addStock,
  updateStock,
  deleteStock,
  getPortfolioWithRealTimeData,
  portfolioInstance, // Export for use in other modules
};

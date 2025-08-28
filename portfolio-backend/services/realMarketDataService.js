const axios = require("axios");
const yahooFinance = require("yahoo-finance2").default;

class RealMarketDataService {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 60000; // 1 minute cache for real-time data
    this.rateLimitDelay = 500; // 500ms between requests
    this.lastRequestTime = 0;
    this.serpApiKey = process.env.SERPAPI_KEY;
  }

  async delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async enforceRateLimit() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;

    if (timeSinceLastRequest < this.rateLimitDelay) {
      await this.delay(this.rateLimitDelay - timeSinceLastRequest);
    }

    this.lastRequestTime = Date.now();
  }

  getCachedData(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    return null;
  }

  setCachedData(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  // Convert Indian stock symbols to appropriate formats
  formatSymbolForYahoo(symbol) {
    // If it's a BSE code (numeric), add .BO suffix
    if (/^\d+$/.test(symbol)) {
      return `${symbol}.BO`;
    }

    // If it's an NSE symbol, add .NS suffix
    if (symbol && !symbol.includes(".")) {
      return `${symbol}.NS`;
    }

    return symbol;
  }

  formatSymbolForSerpApi(symbol) {
    // For SerpApi Google Finance, use the format that works: SYMBOL:EXCHANGE
    if (/^\d+$/.test(symbol)) {
      return `${symbol}:BSE`; // BSE stocks: 532174:BSE
    }

    if (symbol && !symbol.includes(":")) {
      return `${symbol}:NSE`; // NSE stocks: HDFCBANK:NSE
    }

    return symbol;
  }

  // Get comprehensive stock data using multiple APIs
  async getStockData(symbol) {
    const cacheKey = `stock_${symbol}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) {
      console.log(`Cache hit for ${symbol}`);
      return cached;
    }

    await this.enforceRateLimit();

    try {
      console.log(`Fetching real data for ${symbol}...`);

      // Try multiple APIs in parallel for better performance
      const [yahooData, serpApiData] = await Promise.allSettled([
        this.fetchFromYahooFinance2(symbol),
        this.fetchFromSerpApi(symbol),
      ]);

      // Combine data from all sources
      const stockData = this.combineStockData(symbol, {
        yahoo: yahooData.status === "fulfilled" ? yahooData.value : null,
        serpApi: serpApiData.status === "fulfilled" ? serpApiData.value : null,
      });

      this.setCachedData(cacheKey, stockData);
      console.log(`Successfully fetched data for ${symbol}:`, stockData);
      return stockData;
    } catch (error) {
      console.error(`Error fetching data for ${symbol}:`, error.message);
      throw new Error(`Failed to fetch data for ${symbol}: ${error.message}`);
    }
  }

  async fetchFromYahooFinance2(symbol) {
    try {
      const formattedSymbol = this.formatSymbolForYahoo(symbol);
      console.log(`Fetching from Yahoo Finance 2 for ${formattedSymbol}...`);

      // Get quote data
      const quote = await yahooFinance.quote(formattedSymbol);

      // Get additional financial data
      let financialData = null;
      try {
        const quoteSummary = await yahooFinance.quoteSummary(formattedSymbol, {
          modules: ["defaultKeyStatistics", "financialData", "summaryDetail"],
        });
        financialData = quoteSummary;
      } catch (financialError) {
        console.log(
          `Financial data not available for ${formattedSymbol}:`,
          financialError.message
        );
      }

      return {
        price: quote.regularMarketPrice || quote.previousClose,
        previousClose: quote.previousClose,
        dayHigh: quote.regularMarketDayHigh,
        dayLow: quote.regularMarketDayLow,
        volume: quote.regularMarketVolume,
        marketCap: quote.marketCap,
        change: quote.regularMarketChange,
        changePercent: quote.regularMarketChangePercent,
        currency: quote.currency,
        exchange: quote.fullExchangeName,
        // Financial data if available
        peRatio: financialData?.defaultKeyStatistics?.trailingPE?.raw,
        bookValue: financialData?.defaultKeyStatistics?.bookValue?.raw,
        priceToBook: financialData?.defaultKeyStatistics?.priceToBook?.raw,
        debtToEquity: financialData?.defaultKeyStatistics?.debtToEquity?.raw,
        profitMargin: financialData?.financialData?.profitMargins?.raw,
        revenueGrowth: financialData?.financialData?.revenueGrowth?.raw,
        source: "yahoo-finance2",
      };
    } catch (error) {
      console.error(`Yahoo Finance 2 error for ${symbol}:`, error.message);
      throw error;
    }
  }

  async fetchFromSerpApi(symbol) {
    if (!this.serpApiKey) {
      throw new Error("SerpApi key not configured");
    }

    try {
      const formattedSymbol = this.formatSymbolForSerpApi(symbol);
      console.log(
        `Fetching from SerpApi Google Finance for ${formattedSymbol}...`
      );

      const url = `https://serpapi.com/search.json?engine=google_finance&q=${encodeURIComponent(
        formattedSymbol
      )}&api_key=${this.serpApiKey}`;

      const response = await axios.get(url, {
        timeout: 15000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
      });

      if (response.data && response.data.summary) {
        const summary = response.data.summary;
        const knowledgeGraph = response.data.knowledge_graph;

        return {
          price: summary.extracted_price,
          currency: summary.currency,
          exchange: summary.exchange,
          afterHoursPrice: summary.market?.extracted_price,
          afterHoursChange: summary.market?.price_movement?.value,
          afterHoursChangePercent: summary.market?.price_movement?.percentage,
          // Extract key stats from knowledge graph
          previousClose: this.extractStatValue(
            knowledgeGraph,
            "Previous close"
          ),
          dayRange: this.extractStatValue(knowledgeGraph, "Day range"),
          yearRange: this.extractStatValue(knowledgeGraph, "Year range"),
          marketCap: this.extractStatValue(knowledgeGraph, "Market cap"),
          peRatio: this.extractStatValue(knowledgeGraph, "P/E ratio"),
          dividend: this.extractStatValue(knowledgeGraph, "Dividend yield"),
          // Financial data from financials section
          financials: response.data.financials,
          source: "serpapi-google-finance",
        };
      }

      throw new Error("Invalid data received from SerpApi");
    } catch (error) {
      console.error(`SerpApi error for ${symbol}:`, error.message);
      throw error;
    }
  }

  extractStatValue(knowledgeGraph, label) {
    if (!knowledgeGraph?.key_stats?.stats) return null;

    const stat = knowledgeGraph.key_stats.stats.find((s) => s.label === label);
    return stat ? stat.value : null;
  }

  combineStockData(symbol, sources) {
    const { yahoo, serpApi } = sources;

    // Prioritize data sources: Yahoo Finance 2 > SerpApi
    const price = yahoo?.price || serpApi?.price;

    if (!price) {
      throw new Error(
        `Failed to fetch price data for ${symbol} from any API source`
      );
    }

    return {
      symbol,
      price: parseFloat(price),
      previousClose: parseFloat(
        yahoo?.previousClose || serpApi?.previousClose || price
      ),
      dayHigh: parseFloat(yahoo?.dayHigh || null),
      dayLow: parseFloat(yahoo?.dayLow || null),
      volume: parseInt(yahoo?.volume || null),
      marketCap: yahoo?.marketCap || serpApi?.marketCap,
      change: parseFloat(yahoo?.change || serpApi?.afterHoursChange || 0),
      changePercent: parseFloat(
        yahoo?.changePercent || serpApi?.afterHoursChangePercent || 0
      ),
      currency: yahoo?.currency || serpApi?.currency || "INR",
      exchange: yahoo?.exchange || serpApi?.exchange || "NSE",
      // Financial metrics
      peRatio: parseFloat(yahoo?.peRatio || serpApi?.peRatio) || null,
      bookValue: parseFloat(yahoo?.bookValue) || null,
      priceToBook: parseFloat(yahoo?.priceToBook) || null,
      debtToEquity: parseFloat(yahoo?.debtToEquity) || null,
      profitMargin: yahoo?.profitMargin
        ? parseFloat(yahoo.profitMargin) * 100
        : null,
      revenueGrowth: yahoo?.revenueGrowth
        ? parseFloat(yahoo.revenueGrowth) * 100
        : null,
      // Additional data
      afterHoursPrice: parseFloat(serpApi?.afterHoursPrice) || null,
      dayRange: serpApi?.dayRange || null,
      yearRange: serpApi?.yearRange || null,
      dividend: serpApi?.dividend || null,
      financials: serpApi?.financials || null,
      lastUpdated: new Date().toISOString(),
      dataSources: [
        yahoo && "yahoo-finance2",
        serpApi && "serpapi-google-finance",
      ].filter(Boolean),
    };
  }

  // Get batch data for multiple stocks
  async getBatchStockData(symbols) {
    const results = {};
    const errors = {};

    console.log(`Fetching batch data for ${symbols.length} symbols...`);

    // Process in smaller batches to avoid overwhelming APIs
    const batchSize = 3;
    for (let i = 0; i < symbols.length; i += batchSize) {
      const batch = symbols.slice(i, i + batchSize);

      const batchPromises = batch.map(async (symbol) => {
        try {
          const data = await this.getStockData(symbol);
          results[symbol] = data;
        } catch (error) {
          errors[symbol] = error.message;
          results[symbol] = null;
        }
      });

      await Promise.all(batchPromises);

      // Delay between batches to respect rate limits
      if (i + batchSize < symbols.length) {
        await this.delay(2000); // 2 second delay between batches
      }
    }

    return { results, errors };
  }

  // Get market indices using SerpApi
  async getMarketIndices() {
    const indices = [
      { name: "NIFTY", symbol: "NIFTY" }, // Plain NIFTY works in markets section
      { name: "SENSEX", symbol: "SENSEX" }, // Plain SENSEX works in markets section
      { name: "BANKNIFTY", symbol: "BANKNIFTY" }, // Plain BANKNIFTY works in markets section
    ];

    const indicesData = {};

    for (const index of indices) {
      try {
        const data = await this.getStockData(index.symbol);
        indicesData[index.name] = {
          name: index.name,
          value: data.price,
          change: data.change,
          changePercent: data.changePercent,
          lastUpdated: data.lastUpdated,
        };
      } catch (error) {
        console.error(`Error fetching ${index.name} data:`, error.message);
        indicesData[index.name] = {
          name: index.name,
          error: `Failed to fetch data: ${error.message}`,
        };
      }
    }

    return indicesData;
  }

  // Clear expired cache entries
  clearExpiredCache() {
    const now = Date.now();
    for (const [key, data] of this.cache.entries()) {
      if (now - data.timestamp > this.cacheTimeout) {
        this.cache.delete(key);
      }
    }
  }
}

module.exports = new RealMarketDataService();

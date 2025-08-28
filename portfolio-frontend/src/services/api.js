import axios from "axios";
import cacheService from "./cacheService";
import requestBatcher from "../utils/requestBatcher";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5050/api";

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000, // 5 seconds for fast cached responses
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error("API Request Error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response.data;
  },
  (error) => {
    console.error("API Response Error:", error);
    console.error("Error details:", {
      message: error.message,
      code: error.code,
      config: error.config,
      response: error.response?.data,
      status: error.response?.status
    });

    if (error.response) {
      // Server responded with error status
      const errorMessage =
        error.response.data?.error || `Server error (${error.response.status})`;
      throw new Error(errorMessage);
    } else if (error.request) {
      // Request was made but no response received
      console.error("No response received:", error.request);
      throw new Error("Network error - unable to connect to server");
    } else {
      // Something else happened
      throw new Error(`Request setup failed: ${error.message}`);
    }
  }
);

// Cached API wrapper
const cachedApiCall = async (url, options = {}, ttl = 15000) => {
  const cacheKey = cacheService.generateKey(url, options.params);

  // Try to get from cache first
  const cachedData = cacheService.get(cacheKey);
  if (cachedData) {
    console.log(`Cache hit for ${url}`);
    return cachedData;
  }

  // Make API call
  console.log(`Cache miss for ${url}, making API call`);
  const response = await api.get(url, options);

  // Cache the response
  cacheService.set(cacheKey, response, ttl);

  return response;
};

// Portfolio API calls
export const portfolioAPI = {
  // Get complete portfolio data (fast, cached)
  getPortfolio: () => api.get("/portfolio"),

  // Get portfolio with real-time data (slower, fresh data)
  getPortfolioRealTime: () => api.get("/portfolio/realtime"),

  // Get portfolio summary
  getSummary: () => api.get("/portfolio/summary"),

  // Get sector data
  getSectors: () => api.get("/portfolio/sectors"),

  // Add new stock
  addStock: (stockData) => api.post("/portfolio/stocks", stockData),

  // Update stock
  updateStock: (id, data) => api.put(`/portfolio/stocks/${id}`, data),

  // Delete stock
  deleteStock: (id) => api.delete(`/portfolio/stocks/${id}`),
};

// Stock API calls
export const stockAPI = {
  // Get current prices (cached for 15 seconds, batched)
  getCurrentPrices: (symbols = null) => {
    const params = symbols ? { symbols: symbols.join(",") } : {};
    const batchKey = "stock_prices";

    return requestBatcher.batch(batchKey, () =>
      cachedApiCall("/stocks/prices", { params }, 15000)
    );
  },

  // Update stock prices
  updatePrices: () => api.post("/stocks/prices/update"),

  // Get financial metrics (cached for 5 minutes, batched)
  getFinancialMetrics: (symbols = null) => {
    const params = symbols ? { symbols: symbols.join(",") } : {};
    const batchKey = "financial_metrics";

    return requestBatcher.batch(batchKey, () =>
      cachedApiCall("/stocks/financials", { params }, 300000)
    );
  },

  // Update financial metrics
  updateFinancialMetrics: () => api.post("/stocks/financials/update"),

  // Get updated portfolio with latest data
  getUpdatedPortfolio: () => api.get("/stocks/portfolio/updated"),
};

// Health check
export const healthAPI = {
  check: () => api.get("/health"),
};

export default api;

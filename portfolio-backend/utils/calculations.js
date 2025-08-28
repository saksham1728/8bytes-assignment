// Utility functions for portfolio calculations

const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return 'N/A';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

const formatPercentage = (percentage) => {
  if (percentage === null || percentage === undefined) return 'N/A';
  return `${percentage.toFixed(2)}%`;
};

const formatNumber = (number) => {
  if (number === null || number === undefined) return 'N/A';
  return new Intl.NumberFormat('en-IN').format(number);
};

const validateStockData = (stockData) => {
  const required = ['particulars', 'purchasePrice', 'quantity', 'exchange', 'sector'];
  const missing = required.filter(field => !stockData[field]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required fields: ${missing.join(', ')}`);
  }
  
  if (stockData.purchasePrice <= 0 || stockData.quantity <= 0) {
    throw new Error('Purchase price and quantity must be positive numbers');
  }
  
  return true;
};

const calculatePortfolioSummary = (stocks) => {
  const summary = {
    totalInvestment: 0,
    totalPresentValue: 0,
    totalGainLoss: 0,
    totalGainLossPercentage: 0,
    stockCount: stocks.length
  };
  
  stocks.forEach(stock => {
    summary.totalInvestment += stock.investment;
    summary.totalPresentValue += (stock.presentValue || stock.investment);
  });
  
  summary.totalGainLoss = summary.totalPresentValue - summary.totalInvestment;
  summary.totalGainLossPercentage = summary.totalInvestment > 0 
    ? (summary.totalGainLoss / summary.totalInvestment) * 100 
    : 0;
  
  return summary;
};

module.exports = {
  formatCurrency,
  formatPercentage,
  formatNumber,
  validateStockData,
  calculatePortfolioSummary
};
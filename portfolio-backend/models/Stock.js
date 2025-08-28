class Stock {
  constructor(data) {
    // Essential fields only
    this.id = data.id;
    this.particulars = data.particulars; // Stock Name
    this.purchasePrice = data.purchasePrice;
    this.quantity = data.quantity;
    this.exchange = data.exchange; // NSE/BSE code
    this.sector = data.sector; // Keep for grouping purposes
    
    // Dynamic data (will be updated from APIs)
    this.cmp = data.cmp || null; // Current Market Price
    this.peRatio = data.peRatio || null; // P/E Ratio from Google Finance
    this.latestEarnings = data.latestEarnings || data.pat || null; // Latest Earnings from Google Finance
    
    // Calculated fields
    this.investment = this.calculateInvestment(); // Purchase Price × Qty
    this.presentValue = this.calculatePresentValue(); // CMP × Qty
    this.gainLoss = this.calculateGainLoss(); // Present Value - Investment
    this.gainLossPercentage = this.calculateGainLossPercentage();
    this.portfolioPercentage = 0; // Portfolio % - calculated at portfolio level
  }

  calculateInvestment() {
    return this.purchasePrice * this.quantity;
  }

  calculatePresentValue() {
    if (!this.cmp) return null;
    return this.cmp * this.quantity;
  }

  calculateGainLoss() {
    if (!this.presentValue) return null;
    return this.presentValue - this.investment;
  }

  calculateGainLossPercentage() {
    if (!this.gainLoss || this.investment === 0) return null;
    return (this.gainLoss / this.investment) * 100;
  }

  updateCMP(newCMP) {
    this.cmp = newCMP;
    this.presentValue = this.calculatePresentValue();
    this.gainLoss = this.calculateGainLoss();
    this.gainLossPercentage = this.calculateGainLossPercentage();
  }

  updateFinancialData(peRatio, latestEarnings) {
    this.peRatio = peRatio;
    this.latestEarnings = latestEarnings;
  }
}

module.exports = Stock;
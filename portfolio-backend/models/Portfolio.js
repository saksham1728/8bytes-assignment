class Portfolio {
  constructor(stocks = []) {
    this.stocks = stocks;
    this.sectors = {};
    this.totalInvestment = 0;
    this.totalPresentValue = 0;
    this.totalGainLoss = 0;
    this.lastUpdated = new Date();
    
    this.calculatePortfolioMetrics();
    this.groupBySector();
  }

  calculatePortfolioMetrics() {
    this.totalInvestment = this.stocks.reduce((sum, stock) => sum + stock.investment, 0);
    this.totalPresentValue = this.stocks.reduce((sum, stock) => sum + (stock.presentValue || stock.investment), 0);
    this.totalGainLoss = this.totalPresentValue - this.totalInvestment;

    // Calculate portfolio percentage for each stock
    this.stocks.forEach(stock => {
      stock.portfolioPercentage = this.totalInvestment > 0 ? (stock.investment / this.totalInvestment) * 100 : 0;
    });
  }

  groupBySector() {
    this.sectors = {};
    
    this.stocks.forEach(stock => {
      if (!this.sectors[stock.sector]) {
        this.sectors[stock.sector] = {
          stocks: [],
          totalInvestment: 0,
          totalPresentValue: 0,
          totalGainLoss: 0,
          portfolioPercentage: 0
        };
      }
      
      this.sectors[stock.sector].stocks.push(stock);
      this.sectors[stock.sector].totalInvestment += stock.investment;
      this.sectors[stock.sector].totalPresentValue += (stock.presentValue || stock.investment);
    });

    // Calculate sector-level metrics
    Object.keys(this.sectors).forEach(sectorName => {
      const sector = this.sectors[sectorName];
      sector.totalGainLoss = sector.totalPresentValue - sector.totalInvestment;
      sector.portfolioPercentage = this.totalInvestment > 0 ? (sector.totalInvestment / this.totalInvestment) * 100 : 0;
    });
  }

  updateStock(stockId, newCMP, peRatio = null, latestEarnings = null) {
    const stock = this.stocks.find(s => s.id === stockId);
    if (stock) {
      stock.updateCMP(newCMP);
      if (peRatio !== null || latestEarnings !== null) {
        stock.updateFinancialData(peRatio, latestEarnings);
      }
      this.calculatePortfolioMetrics();
      this.groupBySector();
      this.lastUpdated = new Date();
    }
  }

  addStock(stock) {
    this.stocks.push(stock);
    this.calculatePortfolioMetrics();
    this.groupBySector();
  }

  removeStock(stockId) {
    this.stocks = this.stocks.filter(s => s.id !== stockId);
    this.calculatePortfolioMetrics();
    this.groupBySector();
  }

  toJSON() {
    return {
      stocks: this.stocks,
      sectors: this.sectors,
      totalInvestment: this.totalInvestment,
      totalPresentValue: this.totalPresentValue,
      totalGainLoss: this.totalGainLoss,
      lastUpdated: this.lastUpdated
    };
  }
}

module.exports = Portfolio;
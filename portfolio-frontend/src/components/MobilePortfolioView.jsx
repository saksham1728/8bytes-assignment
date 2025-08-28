import React, { memo } from 'react';

const MobilePortfolioView = memo(({ portfolio, loading = false }) => {
  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-4 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/4"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!portfolio || !portfolio.stocks) {
    return (
      <div className="bg-white rounded-lg shadow p-6 text-center">
        <p className="text-gray-500">No portfolio data available</p>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return '₹0';
    return `₹${Math.abs(amount).toLocaleString('en-IN')}`;
  };

  const formatPercentage = (percentage) => {
    if (percentage === null || percentage === undefined) return '0%';
    return `${percentage.toFixed(2)}%`;
  };

  return (
    <div className="space-y-4">
      {/* Portfolio Summary Card */}
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Portfolio Summary</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Total Investment</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatCurrency(portfolio.totalInvestment)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Present Value</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatCurrency(portfolio.totalPresentValue)}
            </p>
          </div>
          <div className="col-span-2">
            <p className="text-sm text-gray-500">Total Gain/Loss</p>
            <p className={`text-lg font-semibold ${
              (portfolio.totalGainLoss || 0) >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {(portfolio.totalGainLoss || 0) >= 0 ? '+' : '-'}
              {formatCurrency(portfolio.totalGainLoss)}
              {portfolio.totalInvestment > 0 && (
                <span className="text-sm ml-1">
                  ({formatPercentage((portfolio.totalGainLoss / portfolio.totalInvestment) * 100)})
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Stock Cards */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-900 px-1">Holdings ({portfolio.stocks.length})</h3>
        {portfolio.stocks.map((stock) => (
          <div key={stock.id} className="bg-white rounded-lg shadow p-4">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 text-sm">{stock.particulars}</h4>
                <p className="text-xs text-gray-500">{stock.sector}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {formatCurrency(stock.cmp || stock.purchasePrice)}
                </p>
                <p className="text-xs text-gray-500">Current Price</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-500">Quantity</p>
                <p className="font-medium">{stock.quantity}</p>
              </div>
              <div>
                <p className="text-gray-500">Investment</p>
                <p className="font-medium">{formatCurrency(stock.investment)}</p>
              </div>
              <div>
                <p className="text-gray-500">Present Value</p>
                <p className="font-medium">{formatCurrency(stock.presentValue || stock.investment)}</p>
              </div>
              <div>
                <p className="text-gray-500">Gain/Loss</p>
                <p className={`font-medium ${
                  (stock.gainLoss || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {(stock.gainLoss || 0) >= 0 ? '+' : ''}
                  {formatCurrency(stock.gainLoss)}
                </p>
              </div>
            </div>

            {stock.gainLossPercentage !== null && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Return</span>
                  <span className={`text-sm font-medium ${
                    stock.gainLossPercentage >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stock.gainLossPercentage >= 0 ? '+' : ''}
                    {formatPercentage(stock.gainLossPercentage)}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});

MobilePortfolioView.displayName = 'MobilePortfolioView';

export default MobilePortfolioView;
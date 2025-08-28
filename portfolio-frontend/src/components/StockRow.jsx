import React, { memo } from 'react';

const StockRow = memo(({ stock, index, loading = false }) => {
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'N/A';
    return `₹${Math.abs(amount).toLocaleString('en-IN')}`;
  };

  const formatPercentage = (percentage) => {
    if (percentage === null || percentage === undefined) return 'N/A';
    return `${percentage.toFixed(2)}%`;
  };

  const formatNumber = (number) => {
    if (number === null || number === undefined) return 'N/A';
    return number.toLocaleString('en-IN');
  };

  const LoadingCell = () => (
    <div className="flex items-center">
      <div className="animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
    </div>
  );

  const getGainLossColor = (value) => {
    if (value === null || value === undefined) return 'text-gray-500';
    return value >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getGainLossIcon = (value) => {
    if (value === null || value === undefined) return null;
    
    if (value >= 0) {
      return (
        <svg className="w-4 h-4 text-green-500 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
        </svg>
      );
    } else {
      return (
        <svg className="w-4 h-4 text-red-500 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
        </svg>
      );
    }
  };

  const getBackgroundColor = () => {
    return index % 2 === 0 ? 'bg-white' : 'bg-gray-50';
  };

  return (
    <tr className={`${getBackgroundColor()} hover:bg-gray-100 transition-colors duration-150`}>
      {/* Particulars (Stock Name) */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div>
            <div className="text-sm font-medium text-gray-900">
              {stock.particulars}
            </div>
            <div className="text-sm text-gray-500">
              {stock.sector}
            </div>
          </div>
        </div>
      </td>

      {/* Purchase Price */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {formatCurrency(stock.purchasePrice)}
      </td>

      {/* Quantity */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {formatNumber(stock.quantity)}
      </td>

      {/* Investment (Purchase Price × Qty) */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
        {formatCurrency(stock.investment)}
      </td>

      {/* Portfolio Percentage */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        <div className="flex items-center">
          <div className="flex-1">
            {formatPercentage(stock.portfolioPercentage)}
          </div>
          <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(stock.portfolioPercentage || 0, 100)}%` }}
            ></div>
          </div>
        </div>
      </td>

      {/* NSE/BSE */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
        {stock.exchange}
      </td>

      {/* CMP (Current Market Price) */}
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        {loading ? <LoadingCell /> : (
          <div className="text-gray-900 font-medium">
            {stock.cmp ? formatCurrency(stock.cmp) : (
              <span className="text-yellow-600">Loading...</span>
            )}
          </div>
        )}
      </td>

      {/* Present Value (CMP × Qty) */}
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        {loading ? <LoadingCell /> : (
          <div className="text-gray-900 font-medium">
            {stock.presentValue ? formatCurrency(stock.presentValue) : (
              <span className="text-yellow-600">Loading...</span>
            )}
          </div>
        )}
      </td>

      {/* Gain/Loss (Present Value - Investment) */}
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        {loading ? <LoadingCell /> : (
          stock.gainLoss !== null ? (
            <div className={`flex items-center font-medium ${getGainLossColor(stock.gainLoss)}`}>
              {getGainLossIcon(stock.gainLoss)}
              <span>
                {stock.gainLoss >= 0 ? '+' : ''}{formatCurrency(stock.gainLoss)}
              </span>
            </div>
          ) : (
            <span className="text-yellow-600">Loading...</span>
          )
        )}
      </td>

      {/* P/E Ratio */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {loading ? <LoadingCell /> : (
          <div>
            {stock.peRatio !== null && stock.peRatio !== undefined ? (
              <span className={`font-medium ${
                stock.peRatio < 15 ? 'text-green-600' : 
                stock.peRatio > 25 ? 'text-red-600' : 'text-gray-900'
              }`}>
                {stock.peRatio.toFixed(1)}
              </span>
            ) : (
              <span className="text-gray-500">N/A</span>
            )}
          </div>
        )}
      </td>

      {/* Latest Earnings */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {loading ? <LoadingCell /> : (
          <div>
            {stock.latestEarnings !== null && stock.latestEarnings !== undefined ? (
              <div>
                <div className="font-medium">{formatNumber(stock.latestEarnings)}</div>
                <div className="text-xs text-gray-500">Cr</div>
              </div>
            ) : (
              <span className="text-gray-500">N/A</span>
            )}
          </div>
        )}
      </td>
    </tr>
  );
});

StockRow.displayName = 'StockRow';

export default StockRow;
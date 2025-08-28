import React, { useState, memo } from 'react';

// Simplified StockRow component for sector view
const SectorStockRow = memo(({ stock, index, loading = false }) => {
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'N/A';
    return `₹${Math.abs(amount).toLocaleString('en-IN')}`;
  };

  const formatPercentage = (percentage) => {
    if (percentage === null || percentage === undefined) return 'N/A';
    return `${percentage.toFixed(2)}%`;
  };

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

  const gainLoss = stock.gainLoss || (stock.presentValue ? stock.presentValue - stock.investment : 0);
  const gainLossPercentage = stock.gainLossPercentage || (stock.investment > 0 ? (gainLoss / stock.investment) * 100 : 0);

  return (
    <tr className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
      {/* Particulars */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900">{stock.particulars}</div>
        <div className="text-sm text-gray-500">{stock.exchange}</div>
      </td>
      
      {/* Purchase Price */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {formatCurrency(stock.purchasePrice)}
      </td>
      
      {/* Quantity */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {stock.quantity}
      </td>
      
      {/* Investment */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {formatCurrency(stock.investment)}
      </td>
      
      {/* Portfolio Percentage */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {formatPercentage(stock.portfolioPercentage)}
      </td>
      
      {/* NSE/BSE */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {stock.exchange || 'NSE'}
      </td>
      
      {/* CMP */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {loading ? (
          <div className="animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
        ) : (
          formatCurrency(stock.cmp || stock.purchasePrice)
        )}
      </td>
      
      {/* Present Value */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {loading ? (
          <div className="animate-pulse bg-gray-200 h-4 w-20 rounded"></div>
        ) : (
          formatCurrency(stock.presentValue || stock.investment)
        )}
      </td>
      
      {/* Gain/Loss */}
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        {loading ? (
          <div className="animate-pulse bg-gray-200 h-4 w-20 rounded"></div>
        ) : (
          <div className={`flex items-center ${getGainLossColor(gainLoss)}`}>
            {getGainLossIcon(gainLoss)}
            <span>
              {gainLoss >= 0 ? '+' : ''}{formatCurrency(gainLoss)}
            </span>
            <span className="ml-2 text-xs">
              ({gainLoss >= 0 ? '+' : ''}{formatPercentage(gainLossPercentage)})
            </span>
          </div>
        )}
      </td>
      
      {/* P/E Ratio */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {stock.peRatio || 'N/A'}
      </td>
      
      {/* Latest Earnings */}
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {stock.latestEarnings ? formatCurrency(stock.latestEarnings) : 'N/A'}
      </td>
    </tr>
  );
});

const SectorGroup = memo(({ sectorName, sectorData, loading = false }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'N/A';
    return `₹${Math.abs(amount).toLocaleString('en-IN')}`;
  };

  const formatPercentage = (percentage) => {
    if (percentage === null || percentage === undefined) return 'N/A';
    return `${percentage.toFixed(2)}%`;
  };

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

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="mb-6">
      {/* Sector Header */}
      <div 
        className="bg-gray-100 border border-gray-200 rounded-t-lg px-6 py-4 cursor-pointer hover:bg-gray-200 transition-colors duration-150"
        onClick={toggleExpanded}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center">
              {isExpanded ? (
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{sectorName}</h3>
              <p className="text-sm text-gray-600">
                {sectorData.stocks.length} stock{sectorData.stocks.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            {/* Portfolio Percentage */}
            <div className="text-center">
              <div className="text-sm text-gray-500">Portfolio %</div>
              <div className="text-lg font-semibold text-gray-900">
                {formatPercentage(sectorData.portfolioPercentage)}
              </div>
            </div>
            
            {/* Total Investment */}
            <div className="text-center">
              <div className="text-sm text-gray-500">Investment</div>
              <div className="text-lg font-semibold text-gray-900">
                {formatCurrency(sectorData.totalInvestment)}
              </div>
            </div>
            
            {/* Present Value */}
            <div className="text-center">
              <div className="text-sm text-gray-500">Present Value</div>
              <div className="text-lg font-semibold text-gray-900">
                {formatCurrency(sectorData.totalPresentValue)}
              </div>
            </div>
            
            {/* Gain/Loss */}
            <div className="text-center">
              <div className="text-sm text-gray-500">Gain/Loss</div>
              <div className={`text-lg font-semibold flex items-center ${getGainLossColor(sectorData.totalGainLoss)}`}>
                {getGainLossIcon(sectorData.totalGainLoss)}
                <span>
                  {sectorData.totalGainLoss >= 0 ? '+' : ''}{formatCurrency(sectorData.totalGainLoss)}
                </span>
              </div>
            </div>
            
            {/* Gain/Loss Percentage */}
            <div className="text-center">
              <div className="text-sm text-gray-500">Gain/Loss %</div>
              <div className={`text-lg font-semibold flex items-center ${getGainLossColor(
                sectorData.totalInvestment > 0 ? (sectorData.totalGainLoss / sectorData.totalInvestment) * 100 : 0
              )}`}>
                {getGainLossIcon(sectorData.totalGainLoss)}
                <span>
                  {sectorData.totalInvestment > 0 ? (
                    <>
                      {sectorData.totalGainLoss >= 0 ? '+' : ''}
                      {formatPercentage((sectorData.totalGainLoss / sectorData.totalInvestment) * 100)}
                    </>
                  ) : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
            <span>Sector allocation</span>
            <span>{formatPercentage(sectorData.portfolioPercentage)}</span>
          </div>
          <div className="w-full bg-gray-300 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(sectorData.portfolioPercentage || 0, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>
      
      {/* Sector Stocks Table */}
      {isExpanded && (
        <div className="bg-white border-l border-r border-b border-gray-200 rounded-b-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Particulars
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Purchase Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Investment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Portfolio (%)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    NSE/BSE
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    CMP
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Present Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Gain/Loss
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    P/E Ratio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Latest Earnings
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sectorData.stocks.map((stock, index) => (
                  <SectorStockRow 
                    key={stock.id} 
                    stock={stock} 
                    index={index} 
                    loading={loading} 
                  />
                ))}
              </tbody>
            </table>
          </div>
          
          {sectorData.stocks.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No stocks found in this sector</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
});


export default SectorGroup;
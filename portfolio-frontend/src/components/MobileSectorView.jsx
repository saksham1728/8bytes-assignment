import React, { useState, memo } from 'react';

const MobileSectorView = memo(({ portfolio, loading = false }) => {
  const [expandedSectors, setExpandedSectors] = useState(new Set());

  const toggleSector = (sectorName) => {
    const newExpanded = new Set(expandedSectors);
    if (newExpanded.has(sectorName)) {
      newExpanded.delete(sectorName);
    } else {
      newExpanded.add(sectorName);
    }
    setExpandedSectors(newExpanded);
  };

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

  if (!portfolio || !portfolio.sectors) {
    return (
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="text-center py-12">
            <p className="text-gray-500">No sector data available</p>
          </div>
        </div>
      </div>
    );
  }

  const sectorNames = Object.keys(portfolio.sectors);

  return (
    <div className="space-y-4">
      {/* Portfolio Overview Card */}
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Portfolio Overview</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(portfolio.totalInvestment)}
            </div>
            <div className="text-sm text-gray-500">Total Investment</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(portfolio.totalPresentValue)}
            </div>
            <div className="text-sm text-gray-500">Present Value</div>
          </div>
        </div>
        <div className="mt-4 text-center">
          <div className={`text-xl font-bold ${getGainLossColor(portfolio.totalGainLoss)}`}>
            {portfolio.totalGainLoss >= 0 ? '+' : ''}{formatCurrency(portfolio.totalGainLoss)}
          </div>
          <div className="text-sm text-gray-500">Total Gain/Loss</div>
        </div>
      </div>

      {/* Sector Cards */}
      {sectorNames.map((sectorName) => {
        const sectorData = portfolio.sectors[sectorName];
        const isExpanded = expandedSectors.has(sectorName);
        
        return (
          <div key={sectorName} className="bg-white shadow rounded-lg overflow-hidden">
            {/* Sector Header */}
            <div 
              className="px-4 py-4 bg-gray-50 cursor-pointer"
              onClick={() => toggleSector(sectorName)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    {isExpanded ? (
                      <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                  </div>
                  <div className="ml-3">
                    <h4 className="text-lg font-medium text-gray-900">{sectorName}</h4>
                    <p className="text-sm text-gray-500">
                      {sectorData.stocks.length} stock{sectorData.stocks.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {formatPercentage(sectorData.portfolioPercentage)}
                  </div>
                  <div className="text-xs text-gray-500">of portfolio</div>
                </div>
              </div>

              {/* Sector Summary */}
              <div className="mt-4 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-900">
                    {formatCurrency(sectorData.totalInvestment)}
                  </div>
                  <div className="text-xs text-gray-500">Investment</div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-900">
                    {formatCurrency(sectorData.totalPresentValue)}
                  </div>
                  <div className="text-xs text-gray-500">Present Value</div>
                </div>
                <div className="text-center">
                  <div className={`text-sm font-medium ${getGainLossColor(sectorData.totalGainLoss)}`}>
                    {sectorData.totalGainLoss >= 0 ? '+' : ''}{formatCurrency(sectorData.totalGainLoss)}
                  </div>
                  <div className="text-xs text-gray-500">Gain/Loss</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-3">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(sectorData.portfolioPercentage || 0, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Expanded Stock List */}
            {isExpanded && (
              <div className="px-4 py-4 space-y-3">
                {sectorData.stocks.map((stock) => (
                  <div key={stock.id} className="border-l-4 border-blue-200 pl-4">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900">{stock.particulars}</h5>
                      <span className="text-xs text-gray-500 font-mono">{stock.exchange}</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-500">Investment:</span>
                        <span className="ml-2 font-medium">{formatCurrency(stock.investment)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Present Value:</span>
                        <span className="ml-2 font-medium">
                          {loading ? (
                            <div className="inline-block animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
                          ) : (
                            formatCurrency(stock.presentValue)
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">CMP:</span>
                        <span className="ml-2 font-medium">
                          {loading ? (
                            <div className="inline-block animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
                          ) : (
                            `₹${stock.cmp?.toLocaleString('en-IN') || 'Loading...'}`
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Gain/Loss:</span>
                        <span className={`ml-2 font-medium ${getGainLossColor(stock.gainLoss)}`}>
                          {loading ? (
                            <div className="inline-block animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
                          ) : (
                            <>
                              {stock.gainLoss >= 0 ? '+' : ''}{formatCurrency(stock.gainLoss)}
                              <span className="text-xs ml-1">
                                ({stock.gainLossPercentage >= 0 ? '+' : ''}{formatPercentage(stock.gainLossPercentage)})
                              </span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                      <span>Qty: {stock.quantity}</span>
                      <span>Purchase: ₹{stock.purchasePrice?.toLocaleString('en-IN')}</span>
                      <span>Portfolio: {formatPercentage(stock.portfolioPercentage)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {sectorNames.length === 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="text-center py-12">
              <p className="text-gray-500">No sectors found in portfolio</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

MobileSectorView.displayName = 'MobileSectorView';

export default MobileSectorView;
import React, { useState, memo, useCallback } from "react";
import { StockRow } from "./index";

const ResponsiveTable = memo(({ data = [], loading = false }) => {
  const [selectedColumns, setSelectedColumns] = useState([
    "particulars",
    "purchasePrice",
    "quantity",
    "investment",
    "cmp",
    "presentValue",
    "gainLoss",
    "gainLossPercentage",
  ]);
  const [showColumnSelector, setShowColumnSelector] = useState(false);

  const allColumns = [
    { key: "particulars", label: "Stock Name", essential: true },
    { key: "purchasePrice", label: "Purchase Price", essential: true },
    { key: "quantity", label: "Qty", essential: true },
    { key: "investment", label: "Investment", essential: true },
    { key: "portfolioPercentage", label: "Portfolio %" },
    { key: "exchange", label: "NSE/BSE" },
    { key: "cmp", label: "CMP", essential: true },
    { key: "presentValue", label: "Present Value", essential: true },
    { key: "gainLoss", label: "Gain/Loss", essential: true },
    { key: "gainLossPercentage", label: "Gain/Loss %", essential: true },
    { key: "marketCap", label: "Market Cap" },
    { key: "peRatio", label: "P/E (TTM)" },
    { key: "latestEarnings", label: "Latest Earnings" },
    { key: "revenue", label: "Revenue (TTM)" },
    { key: "ebitda", label: "EBITDA (TTM)" },
    { key: "ebitdaPercentage", label: "EBITDA %" },
    { key: "pat", label: "PAT" },
    { key: "patPercentage", label: "PAT %" },
    { key: "sector", label: "Sector" },
  ];

  const toggleColumn = useCallback(
    (columnKey) => {
      const column = allColumns.find((col) => col.key === columnKey);
      if (column?.essential) return; // Don't allow toggling essential columns

      setSelectedColumns((prev) =>
        prev.includes(columnKey)
          ? prev.filter((key) => key !== columnKey)
          : [...prev, columnKey]
      );
    },
    [allColumns]
  );

  const visibleColumns = allColumns.filter((col) =>
    selectedColumns.includes(col.key)
  );

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-2 sm:mb-0">
            Portfolio Holdings
          </h3>

          {/* Mobile Column Selector */}
          <div className="relative">
            <button
              onClick={() => setShowColumnSelector(!showColumnSelector)}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg
                className="h-4 w-4 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                />
              </svg>
              Columns ({selectedColumns.length})
            </button>

            {showColumnSelector && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                <div className="py-1 max-h-64 overflow-y-auto">
                  {allColumns.map((column) => (
                    <label
                      key={column.key}
                      className={`flex items-center px-4 py-2 text-sm hover:bg-gray-50 ${
                        column.essential
                          ? "text-gray-400 cursor-not-allowed"
                          : "text-gray-700 cursor-pointer"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedColumns.includes(column.key)}
                        onChange={() => toggleColumn(column.key)}
                        disabled={column.essential}
                        className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      {column.label}
                      {column.essential && (
                        <span className="ml-2 text-xs text-gray-400">
                          (required)
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {visibleColumns.map((column) => (
                  <th
                    key={column.key}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.map((stock, index) => (
                <StockRow
                  key={stock.id}
                  stock={stock}
                  index={index}
                  loading={loading}
                  visibleColumns={visibleColumns}
                />
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card Layout */}
        <div className="lg:hidden space-y-4">
          {data.map((stock) => (
            <div
              key={stock.id}
              className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
            >
              {/* Stock Header */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">
                    {stock.particulars}
                  </h4>
                  <p className="text-sm text-gray-500">{stock.sector}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {stock.exchange}
                  </div>
                </div>
              </div>

              {/* Key Metrics Grid */}
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider">
                    Investment
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    ₹{stock.investment?.toLocaleString("en-IN") || "N/A"}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider">
                    Present Value
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {loading ? (
                      <div className="animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
                    ) : (
                      `₹${
                        stock.presentValue?.toLocaleString("en-IN") ||
                        "Loading..."
                      }`
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider">
                    CMP
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {loading ? (
                      <div className="animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
                    ) : (
                      `₹${stock.cmp?.toLocaleString("en-IN") || "Loading..."}`
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider">
                    Gain/Loss
                  </div>
                  <div
                    className={`text-sm font-medium flex items-center ${
                      stock.gainLoss >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {loading ? (
                      <div className="animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
                    ) : (
                      <>
                        {stock.gainLoss >= 0 ? (
                          <svg
                            className="w-4 h-4 mr-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M7 11l5-5m0 0l5 5m-5-5v12"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-4 h-4 mr-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M17 13l-5 5m0 0l-5-5m5 5V6"
                            />
                          </svg>
                        )}
                        {stock.gainLoss >= 0 ? "+" : ""}₹
                        {Math.abs(stock.gainLoss || 0).toLocaleString("en-IN")}
                        <span className="ml-2 text-xs">
                          ({stock.gainLossPercentage >= 0 ? "+" : ""}
                          {stock.gainLossPercentage?.toFixed(2) || "0.00"}%)
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Details (Expandable) */}
              <details className="mt-3">
                <summary className="text-sm text-blue-600 cursor-pointer hover:text-blue-800">
                  View Details
                </summary>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Purchase Price:</span>
                    <span className="ml-2 font-medium">
                      ₹{stock.purchasePrice?.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Quantity:</span>
                    <span className="ml-2 font-medium">{stock.quantity}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Portfolio %:</span>
                    <span className="ml-2 font-medium">
                      {stock.portfolioPercentage?.toFixed(2)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Market Cap:</span>
                    <span className="ml-2 font-medium">
                      ₹{stock.marketCap?.toLocaleString("en-IN")} Cr
                    </span>
                  </div>
                </div>
              </details>
            </div>
          ))}
        </div>

        {data.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No stocks found in portfolio</p>
          </div>
        )}
      </div>
    </div>
  );
});

ResponsiveTable.displayName = "ResponsiveTable";

export default ResponsiveTable;

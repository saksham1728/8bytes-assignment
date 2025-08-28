import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  ErrorBoundary,
  PortfolioTable,
  SectorView,
  LoadingSpinner,
  ErrorMessage,
  NetworkStatus,
  ToastContainer,
  DataStatus,
  ResponsiveTable,
  MobileSectorView,
  MobilePortfolioView,
  ResponsiveNavigation,
} from "./components";
import ApiDebug from "./components/ApiDebug";
import { portfolioAPI, stockAPI } from "./services/api";
import { useToast, usePerformance, useResponsive } from "./hooks";

function App() {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [viewMode, setViewMode] = useState("table"); // 'table' or 'sectors'
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(null);
  const [showDebug, setShowDebug] = useState(false); // Disable debug by default

  const { toasts, removeToast, showSuccess, showError, showWarning } =
    useToast();
  const { measureOperation } = usePerformance("App");
  const { isMobile, isTablet } = useResponsive();

  // Define loadPortfolioData function first
  const loadPortfolioData = useCallback(
    async (showToast = false) => {
      return measureOperation("loadPortfolioData", async () => {
        try {
          setLoading(true);
          setError(null);

          const response = await portfolioAPI.getPortfolio();
          if (response.success) {
            setPortfolio(response.data);
            setLastUpdated(new Date(response.data.lastUpdated));

            if (showToast) {
              showSuccess("Portfolio data loaded successfully");
            }
          } else {
            throw new Error(response.error || "Failed to load portfolio");
          }
        } catch (err) {
          console.error("Error loading portfolio:", err);
          const errorMessage = err.message || "Failed to load portfolio data";
          setError(errorMessage);

          if (showToast) {
            showError(`Failed to load portfolio: ${errorMessage}`);
          }
        } finally {
          setLoading(false);
        }
      });
    },
    [showSuccess, showError, measureOperation]
  );

  // Define updatePrices function first
  const updatePrices = useCallback(
    async (showLoading = false, showToast = false) => {
      try {
        if (showLoading) {
          setLoading(true);
        }

        const response = await stockAPI.getCurrentPrices();
        if (response.success) {
          // Update portfolio with new prices using functional update
          setPortfolio((currentPortfolio) => {
            if (!currentPortfolio) return currentPortfolio;
            
            const updatedPortfolio = { ...currentPortfolio };
            if (updatedPortfolio.stocks) {
              updatedPortfolio.stocks = updatedPortfolio.stocks.map((stock) => {
                const newPrice = response.data.prices[stock.exchange];
                if (newPrice) {
                  const presentValue = newPrice * stock.quantity;
                  const gainLoss = presentValue - stock.investment;
                  const gainLossPercentage = (gainLoss / stock.investment) * 100;

                  return {
                    ...stock,
                    cmp: newPrice,
                    presentValue,
                    gainLoss,
                    gainLossPercentage,
                  };
                }
                return stock;
              });

              // Recalculate totals
              updatedPortfolio.totalPresentValue = updatedPortfolio.stocks.reduce(
                (sum, stock) => sum + (stock.presentValue || stock.investment),
                0
              );
              updatedPortfolio.totalGainLoss =
                updatedPortfolio.totalPresentValue -
                updatedPortfolio.totalInvestment;
            }

            return updatedPortfolio;
          });
          
          setLastUpdated(new Date());
          setError(null); // Clear any previous errors

          if (showToast) {
            showSuccess("Prices updated successfully");
          }
        }
      } catch (err) {
        console.error("Error updating prices:", err);
        const errorMessage = err.message || "Failed to update prices";

        // Don't set error for background updates to avoid disrupting user experience
        if (showLoading) {
          setError(errorMessage);
        }

        if (showToast) {
          showError(`Failed to update prices: ${errorMessage}`);
        } else if (!showLoading) {
          // Show a subtle warning for background update failures
          showWarning("Failed to update prices automatically");
        }
      } finally {
        if (showLoading) {
          setLoading(false);
        }
      }
    },
    [showSuccess, showError, showWarning]
  );

  // Load initial portfolio data
  useEffect(() => {
    loadPortfolioData();

    // Load updated data with P/E ratios after a short delay to allow background processing
    const delayedUpdate = setTimeout(() => {
      loadPortfolioData();
    }, 3000); // 3 seconds delay to get updated P/E ratios

    // Check network status and show warning if offline
    if (!navigator.onLine) {
      showWarning("You are offline. Data may not be up to date.");
    }

    return () => clearTimeout(delayedUpdate);
  }, [loadPortfolioData, showWarning]);

  // Set up auto-refresh interval
  useEffect(() => {
    if (isAutoRefresh && portfolio) {
      const interval = setInterval(() => {
        // Only refresh if the tab is visible
        if (!document.hidden) {
          // Load full portfolio data to get updated P/E ratios and prices
          loadPortfolioData();
        }
      }, 30000); // 30 seconds - longer interval since we're loading full data

      setRefreshInterval(interval);

      return () => {
        if (interval) {
          clearInterval(interval);
        }
      };
    } else if (refreshInterval) {
      clearInterval(refreshInterval);
      setRefreshInterval(null);
    }
  }, [isAutoRefresh, portfolio, refreshInterval, loadPortfolioData]);

  // Pause auto-refresh when tab is hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab is hidden, pause auto-refresh
        if (refreshInterval) {
          clearInterval(refreshInterval);
          setRefreshInterval(null);
        }
      } else {
        // Tab is visible, resume auto-refresh if enabled
        if (isAutoRefresh && portfolio && !refreshInterval) {
          const interval = setInterval(() => {
            updatePrices();
          }, 15000);
          setRefreshInterval(interval);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isAutoRefresh, portfolio, refreshInterval, updatePrices]);

  const toggleAutoRefresh = useCallback(() => {
    setIsAutoRefresh(!isAutoRefresh);
  }, [isAutoRefresh]);

  const manualRefresh = useCallback(() => {
    loadPortfolioData(true);
  }, [loadPortfolioData]);

  const handleRetry = useCallback(() => {
    loadPortfolioData(true);
  }, [loadPortfolioData]);

  const handleExport = useCallback(() => {
    // TODO: Implement export functionality
    console.log("Export functionality not yet implemented");
  }, []);

  // Memoize expensive calculations
  const portfolioSummary = useMemo(() => {
    if (!portfolio) return null;

    return {
      totalInvestment: portfolio.totalInvestment || 0,
      totalPresentValue: portfolio.totalPresentValue || 0,
      totalGainLoss: portfolio.totalGainLoss || 0,
      totalStocks: portfolio.stocks?.length || 0,
      gainLossPercentage:
        portfolio.totalInvestment > 0
          ? ((portfolio.totalGainLoss || 0) / portfolio.totalInvestment) * 100
          : 0,
    };
  }, [portfolio]);

  if (loading && !portfolio) {
    return (
      <div className="min-h-screen bg-gray-50">
        <NetworkStatus />
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              Portfolio Dashboard
            </h1>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <LoadingSpinner size="lg" text="Loading portfolio data..." />
        </main>
        <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
      </div>
    );
  }

  if (error && !portfolio) {
    return (
      <div className="min-h-screen bg-gray-50">
        <NetworkStatus />
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              Portfolio Dashboard
            </h1>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ErrorMessage error={error} onRetry={handleRetry} />
        </main>
        <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
      </div>
    );
  }

  // Show debug component if enabled
  if (showDebug) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-gray-50">
          <NetworkStatus />
          <header className="bg-white shadow">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">
                  Portfolio Dashboard - Debug Mode
                </h1>
                <button
                  onClick={() => setShowDebug(false)}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Exit Debug Mode
                </button>
              </div>
            </div>
          </header>
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <ApiDebug />
          </main>
          <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        <NetworkStatus />
        {/* Responsive Navigation */}
        <ResponsiveNavigation
          viewMode={viewMode}
          setViewMode={setViewMode}
          isAutoRefresh={isAutoRefresh}
          toggleAutoRefresh={toggleAutoRefresh}
          onRefresh={manualRefresh}
          onExport={handleExport}
          isMobile={isMobile}
        />

        {/* Main Content */}
        <main
          className={`${
            isMobile
              ? "px-4 py-4"
              : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
          }`}
        >
          {portfolio ? (
            <div>
              {/* Data Status - Hidden on mobile */}
              {!isMobile && (
                <div className="mb-6">
                  <DataStatus
                    lastUpdated={lastUpdated}
                    isLoading={loading}
                    error={error}
                    onRefresh={manualRefresh}
                  />
                </div>
              )}

              {/* Portfolio Summary - Responsive Grid */}
              {!isMobile && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-medium">
                              ₹
                            </span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">
                              Total Investment
                            </dt>
                            <dd className="text-lg font-medium text-gray-900">
                              ₹
                              {portfolioSummary?.totalInvestment?.toLocaleString(
                                "en-IN"
                              ) || "0"}
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-medium">
                              ₹
                            </span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">
                              Present Value
                            </dt>
                            <dd className="text-lg font-medium text-gray-900">
                              ₹
                              {portfolioSummary?.totalPresentValue?.toLocaleString(
                                "en-IN"
                              ) || "0"}
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              (portfolioSummary?.totalGainLoss || 0) >= 0
                                ? "bg-green-500"
                                : "bg-red-500"
                            }`}
                          >
                            <span className="text-white text-sm font-medium">
                              {(portfolioSummary?.totalGainLoss || 0) >= 0
                                ? "+"
                                : "-"}
                            </span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">
                              Total Gain/Loss
                            </dt>
                            <dd
                              className={`text-lg font-medium ${
                                (portfolioSummary?.totalGainLoss || 0) >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              ₹
                              {Math.abs(
                                portfolioSummary?.totalGainLoss || 0
                              ).toLocaleString("en-IN")}
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-medium">
                              #
                            </span>
                          </div>
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">
                              Total Stocks
                            </dt>
                            <dd className="text-lg font-medium text-gray-900">
                              {portfolioSummary?.totalStocks || 0}
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Portfolio Content - Responsive */}
              {isMobile ? (
                viewMode === "table" ? (
                  <MobilePortfolioView
                    portfolio={portfolio}
                    loading={loading}
                  />
                ) : (
                  <MobileSectorView portfolio={portfolio} loading={loading} />
                )
              ) : viewMode === "table" ? (
                isTablet ? (
                  <ResponsiveTable data={portfolio.stocks} loading={loading} />
                ) : (
                  <PortfolioTable portfolio={portfolio} loading={loading} />
                )
              ) : (
                <SectorView portfolio={portfolio} loading={loading} />
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No portfolio data available</p>
            </div>
          )}
        </main>

        <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
      </div>
    </ErrorBoundary>
  );
}

export default App;

import React from 'react';

const UpdateStatus = ({ 
  lastUpdated, 
  isAutoRefresh, 
  isUpdating = false, 
  nextUpdateIn = null 
}) => {
  const formatTimeAgo = (date) => {
    if (!date) return 'Never';
    
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) {
      return `${diffInSeconds}s ago`;
    } else if (diffInSeconds < 3600) {
      return `${Math.floor(diffInSeconds / 60)}m ago`;
    } else {
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    }
  };

  return (
    <div className="flex items-center space-x-4 text-sm text-gray-500">
      {/* Last Updated */}
      <div className="flex items-center">
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Updated {formatTimeAgo(lastUpdated)}</span>
      </div>

      {/* Auto-refresh Status */}
      <div className="flex items-center">
        <div className={`w-2 h-2 rounded-full mr-2 ${
          isAutoRefresh ? 'bg-green-500' : 'bg-gray-400'
        } ${isAutoRefresh && !isUpdating ? 'animate-pulse' : ''}`}></div>
        <span>
          Auto-refresh {isAutoRefresh ? 'ON' : 'OFF'}
        </span>
      </div>

      {/* Update Status */}
      {isUpdating && (
        <div className="flex items-center text-blue-600">
          <svg className="animate-spin w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>Updating...</span>
        </div>
      )}

      {/* Next Update Countdown */}
      {isAutoRefresh && !isUpdating && nextUpdateIn && (
        <div className="flex items-center text-gray-400">
          <span>Next update in {nextUpdateIn}s</span>
        </div>
      )}
    </div>
  );
};

export default UpdateStatus;
import React, { useState } from 'react';
import { portfolioAPI, healthAPI } from '../services/api';

const ApiDebug = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const addResult = (test, success, data, error) => {
    setResults(prev => [...prev, {
      test,
      success,
      data: success ? data : null,
      error: success ? null : error,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const testHealthCheck = async () => {
    setLoading(true);
    try {
      const result = await healthAPI.check();
      addResult('Health Check', true, result);
    } catch (error) {
      addResult('Health Check', false, null, error.message);
    }
    setLoading(false);
  };

  const testPortfolioAPI = async () => {
    setLoading(true);
    try {
      const result = await portfolioAPI.getPortfolio();
      addResult('Portfolio API', true, result);
    } catch (error) {
      addResult('Portfolio API', false, null, error.message);
    }
    setLoading(false);
  };

  const clearResults = () => {
    setResults([]);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">API Debug Console</h2>
      
      <div className="flex gap-4 mb-6">
        <button
          onClick={testHealthCheck}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          Test Health Check
        </button>
        
        <button
          onClick={testPortfolioAPI}
          disabled={loading}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          Test Portfolio API
        </button>
        
        <button
          onClick={clearResults}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Clear Results
        </button>
      </div>

      {loading && (
        <div className="text-blue-600 mb-4">Testing API connection...</div>
      )}

      <div className="space-y-4">
        {results.map((result, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border ${
              result.success 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold">
                {result.test} - {result.success ? 'SUCCESS' : 'FAILED'}
              </h3>
              <span className="text-sm text-gray-500">{result.timestamp}</span>
            </div>
            
            {result.success ? (
              <pre className="text-sm bg-gray-100 p-2 rounded overflow-auto">
                {JSON.stringify(result.data, null, 2)}
              </pre>
            ) : (
              <div className="text-red-600 font-medium">
                Error: {result.error}
              </div>
            )}
          </div>
        ))}
      </div>

      {results.length === 0 && (
        <div className="text-gray-500 text-center py-8">
          Click a test button to check API connectivity
        </div>
      )}
    </div>
  );
};

export default ApiDebug;
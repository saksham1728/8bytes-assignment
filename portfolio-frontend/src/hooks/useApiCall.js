import { useState, useEffect, useCallback } from 'react';
import useRetry from './useRetry';

const useApiCall = (apiFunction, dependencies = [], options = {}) => {
  const {
    immediate = true,
    maxRetries = 3,
    retryDelay = 1000,
    cacheTime = 0
  } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const [lastFetch, setLastFetch] = useState(null);

  const { execute, retry: retryFunction, isLoading, error: retryError } = useRetry(
    apiFunction,
    maxRetries,
    retryDelay
  );

  const fetchData = useCallback(async (...args) => {
    // Check cache if cacheTime is set
    if (cacheTime > 0 && lastFetch && Date.now() - lastFetch < cacheTime) {
      return data;
    }

    try {
      setLoading(true);
      setError(null);
      const result = await execute(...args);
      setData(result);
      setLastFetch(Date.now());
      return result;
    } catch (err) {
      setError(err.message || 'Failed to fetch data');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [execute, cacheTime, lastFetch, data]);

  const refetch = useCallback(() => {
    return fetchData();
  }, [fetchData]);

  const retry = useCallback(() => {
    retryFunction();
    return fetchData();
  }, [retryFunction, fetchData]);

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, dependencies);

  return {
    data,
    loading: loading || isLoading,
    error: error || retryError,
    refetch,
    retry,
    fetchData
  };
};

export default useApiCall;
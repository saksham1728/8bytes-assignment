import { useState, useCallback } from 'react';

const useRetry = (asyncFunction, maxRetries = 3, retryDelay = 1000) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const execute = useCallback(async (...args) => {
    setIsLoading(true);
    setError(null);
    
    let currentRetry = 0;
    
    while (currentRetry <= maxRetries) {
      try {
        const result = await asyncFunction(...args);
        setIsLoading(false);
        setRetryCount(0);
        return result;
      } catch (err) {
        currentRetry++;
        setRetryCount(currentRetry);
        
        if (currentRetry > maxRetries) {
          setError(err.message || 'Operation failed after multiple attempts');
          setIsLoading(false);
          throw err;
        }
        
        // Wait before retrying
        if (currentRetry <= maxRetries) {
          await new Promise(resolve => setTimeout(resolve, retryDelay * currentRetry));
        }
      }
    }
  }, [asyncFunction, maxRetries, retryDelay]);

  const retry = useCallback(() => {
    setRetryCount(0);
    setError(null);
  }, []);

  return {
    execute,
    retry,
    isLoading,
    error,
    retryCount
  };
};

export default useRetry;
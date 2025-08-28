import { useEffect, useRef, useCallback } from 'react';

const useAutoRefresh = (callback, interval = 15000, enabled = true) => {
  const intervalRef = useRef(null);
  const callbackRef = useRef(callback);

  // Update callback ref when callback changes
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const startInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    intervalRef.current = setInterval(() => {
      // Only execute if tab is visible
      if (!document.hidden) {
        callbackRef.current();
      }
    }, interval);
  }, [interval]);

  const stopInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Handle visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (enabled) {
        if (document.hidden) {
          stopInterval();
        } else {
          startInterval();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled, startInterval, stopInterval]);

  // Start/stop interval based on enabled state
  useEffect(() => {
    if (enabled) {
      startInterval();
    } else {
      stopInterval();
    }

    return () => {
      stopInterval();
    };
  }, [enabled, startInterval, stopInterval]);

  return {
    start: startInterval,
    stop: stopInterval,
    isRunning: intervalRef.current !== null
  };
};

export default useAutoRefresh;
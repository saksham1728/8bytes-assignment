import { useEffect, useRef, useCallback } from 'react';

const usePerformance = (componentName) => {
  const renderCount = useRef(0);
  const startTime = useRef(null);
  const lastRenderTime = useRef(null);

  useEffect(() => {
    renderCount.current += 1;
    const now = performance.now();
    
    if (startTime.current === null) {
      startTime.current = now;
    }
    
    if (lastRenderTime.current !== null) {
      const renderTime = now - lastRenderTime.current;
      if (renderTime > 16) { // More than 16ms (60fps threshold)
        console.warn(`${componentName} slow render: ${renderTime.toFixed(2)}ms`);
      }
    }
    
    lastRenderTime.current = now;
  });

  const measureOperation = useCallback((operationName, operation) => {
    const start = performance.now();
    const result = operation();
    const end = performance.now();
    
    console.log(`${componentName} - ${operationName}: ${(end - start).toFixed(2)}ms`);
    
    return result;
  }, [componentName]);

  const getStats = useCallback(() => {
    const now = performance.now();
    return {
      componentName,
      renderCount: renderCount.current,
      totalTime: startTime.current ? now - startTime.current : 0,
      averageRenderTime: startTime.current && renderCount.current > 0 
        ? (now - startTime.current) / renderCount.current 
        : 0
    };
  }, [componentName]);

  return {
    measureOperation,
    getStats,
    renderCount: renderCount.current
  };
};

export default usePerformance;
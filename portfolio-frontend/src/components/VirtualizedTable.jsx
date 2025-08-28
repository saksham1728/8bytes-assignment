import React, { memo, useMemo, useCallback, useState, useRef} from 'react';

const VirtualizedTable = memo(({ 
  data = [], 
  columns = [], 
  rowHeight = 60, 
  containerHeight = 400,
  overscan = 5 
}) => {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef(null);

  const visibleRange = useMemo(() => {
    const start = Math.floor(scrollTop / rowHeight);
    const visibleCount = Math.ceil(containerHeight / rowHeight);
    const end = Math.min(start + visibleCount + overscan, data.length);
    
    return {
      start: Math.max(0, start - overscan),
      end,
      visibleCount
    };
  }, [scrollTop, rowHeight, containerHeight, overscan, data.length]);

  const visibleData = useMemo(() => {
    return data.slice(visibleRange.start, visibleRange.end);
  }, [data, visibleRange.start, visibleRange.end]);

  const totalHeight = data.length * rowHeight;
  const offsetY = visibleRange.start * rowHeight;

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  const renderRow = useCallback((item, index) => {
    const actualIndex = visibleRange.start + index;
    
    return (
      <tr 
        key={item.id || actualIndex}
        className={`${actualIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100`}
        style={{ height: rowHeight }}
      >
        {columns.map((column, colIndex) => (
          <td 
            key={colIndex}
            className="px-6 py-4 whitespace-nowrap text-sm"
            style={{ minWidth: column.width || 'auto' }}
          >
            {column.render ? column.render(item, actualIndex) : item[column.key]}
          </td>
        ))}
      </tr>
    );
  }, [columns, rowHeight, visibleRange.start]);

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
          Virtualized Portfolio Table ({data.length} items)
        </h3>
        
        <div 
          ref={containerRef}
          className="overflow-auto border border-gray-200 rounded-lg"
          style={{ height: containerHeight }}
          onScroll={handleScroll}
        >
          <div style={{ height: totalHeight, position: 'relative' }}>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={index}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      style={{ minWidth: column.width || 'auto' }}
                    >
                      {column.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody 
                className="bg-white divide-y divide-gray-200"
                style={{ 
                  transform: `translateY(${offsetY}px)`,
                  position: 'relative'
                }}
              >
                {visibleData.map((item, index) => renderRow(item, index))}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="mt-4 text-sm text-gray-500">
          Showing {visibleRange.start + 1}-{Math.min(visibleRange.end, data.length)} of {data.length} items
        </div>
      </div>
    </div>
  );
});

VirtualizedTable.displayName = 'VirtualizedTable';

export default VirtualizedTable;
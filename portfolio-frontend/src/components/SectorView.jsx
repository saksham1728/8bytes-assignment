import React, { memo, useMemo } from 'react';
import SectorGroup from './SectorGroup';

const SectorView = memo(({ portfolio, loading = false }) => {
  const sectorNames = useMemo(() => {
    return Object.keys(portfolio?.sectors || {});
  }, [portfolio?.sectors]);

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

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Portfolio by Sectors
          </h3>
          <p className="text-sm text-gray-600 mb-6">
            Your portfolio is diversified across {sectorNames.length} sector{sectorNames.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {sectorNames.map((sectorName) => (
        <SectorGroup
          key={sectorName}
          sectorName={sectorName}
          sectorData={portfolio.sectors[sectorName]}
          loading={loading}
        />
      ))}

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

SectorView.displayName = 'SectorView';

export default SectorView;
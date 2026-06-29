import React from 'react';
import { useFitness } from '../context/FitnessContext';

export const HeartRateZones: React.FC = () => {
  const { heartRateHistory, currentHeartRate, isHeartRateActive } = useFitness();

  // Calculate time in each zone from history
  const calculateZoneMinutes = () => {
    if (heartRateHistory.length === 0) return [];
    
    const zones = [
      { zone: 'Zone 5', range: '170-200 bpm', minutes: 0, color: '#ef4444', description: 'Maximum effort' },
      { zone: 'Zone 4', range: '150-170 bpm', minutes: 0, color: '#f97316', description: 'Hard effort' },
      { zone: 'Zone 3', range: '130-150 bpm', minutes: 0, color: '#eab308', description: 'Moderate effort' },
      { zone: 'Zone 2', range: '110-130 bpm', minutes: 0, color: '#22c55e', description: 'Light effort' },
      { zone: 'Zone 1', range: '60-110 bpm', minutes: 0, color: '#3b82f6', description: 'Very light effort' },
    ];

    heartRateHistory.forEach((reading) => {
      if (reading.bpm >= 170) zones[0].minutes++;
      else if (reading.bpm >= 150) zones[1].minutes++;
      else if (reading.bpm >= 130) zones[2].minutes++;
      else if (reading.bpm >= 110) zones[3].minutes++;
      else zones[4].minutes++;
    });

    // Convert readings (roughly 1 per second) to minutes
    zones.forEach(z => z.minutes = Math.round(z.minutes / 60));
    
    return zones;
  };

  const heartRateZones = calculateZoneMinutes();
  const totalMinutes = heartRateZones.reduce((sum, z) => sum + z.minutes, 0);
  const hasData = heartRateHistory.length > 0 || isHeartRateActive;

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-gray-900">Heart Rate Zones</h3>
          <p className="text-xs sm:text-sm text-gray-500">
            {hasData ? `${totalMinutes} min tracked` : 'Start tracking to see zones'}
          </p>
        </div>
        {isHeartRateActive && (
          <div className="flex items-center gap-2 bg-red-50 px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-semibold text-red-600">{currentHeartRate} BPM</span>
          </div>
        )}
      </div>

      {!hasData || heartRateZones.every(z => z.minutes === 0) ? (
        <div className="text-center py-8 text-gray-400">
          <span className="text-4xl block mb-3">❤️</span>
          <p className="text-sm font-medium">No Heart Rate Data</p>
          <p className="text-xs mt-1">Start a workout or tracking to monitor your heart rate</p>
        </div>
      ) : (
        <>
          {/* Stacked Bar */}
          <div className="flex h-6 rounded-full overflow-hidden mb-5 shadow-inner">
            {heartRateZones.map((zone) => {
              const pct = totalMinutes > 0 ? (zone.minutes / totalMinutes) * 100 : 0;
              return pct > 0 ? (
                <div
                  key={zone.zone}
                  style={{ width: `${pct}%`, background: zone.color }}
                  className="relative group cursor-pointer transition-opacity hover:opacity-80"
                  title={`${zone.zone}: ${zone.minutes} min`}
                />
              ) : null;
            })}
          </div>

          {/* Zone Details */}
          <div className="space-y-3">
            {heartRateZones.map((zone) => {
              const pct = totalMinutes > 0 ? Math.round((zone.minutes / totalMinutes) * 100) : 0;
              return (
                <div key={zone.zone} className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ background: zone.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">{zone.zone}</span>
                        <span className="text-xs text-gray-400">({zone.range})</span>
                      </div>
                      <span className="text-sm font-bold" style={{ color: zone.color }}>
                        {zone.minutes}m
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, background: zone.color }}
                        />
                      </div>
                      <span className="text-xs text-gray-400 w-8 text-right">{pct}%</span>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5">{zone.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

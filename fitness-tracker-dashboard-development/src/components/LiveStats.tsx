import React, { useEffect, useState } from 'react';
import { useFitness } from '../context/FitnessContext';

export const LiveStats: React.FC = () => {
  const {
    currentSteps,
    todayCalories,
    currentDistance,
    currentHeartRate,
    heartRateZone,
    isStepTracking,
    isHeartRateActive,
    currentActiveMinutes,
    stepGoal,
    stepConfidence,
    activityIntensity,
    cadence,
    isRealMovement,
    startStepTracking,
    startHeartRateTracking,
    hasMotionPermission,
    requestMotionPermission,
    isMotionSupported,
  } = useFitness();

  const [pulse, setPulse] = useState(false);
  const [prevHeartRate, setPrevHeartRate] = useState(currentHeartRate);

  // Pulse animation on heart rate change
  useEffect(() => {
    if (currentHeartRate !== prevHeartRate) {
      setPulse(true);
      const timer = setTimeout(() => setPulse(false), 300);
      setPrevHeartRate(currentHeartRate);
      return () => clearTimeout(timer);
    }
  }, [currentHeartRate, prevHeartRate]);

  const handleStartTracking = async () => {
    if (isMotionSupported && !hasMotionPermission) {
      const granted = await requestMotionPermission();
      if (!granted) {
        alert('Motion permission is required for step tracking.');
        return;
      }
    }
    startStepTracking();
    startHeartRateTracking();
  };

  const stepProgress = Math.min((currentSteps / stepGoal) * 100, 100);
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (stepProgress / 100) * circumference;

  const getZoneColor = (zone: number): string => {
    const colors: Record<number, string> = {
      1: '#3b82f6',
      2: '#22c55e',
      3: '#eab308',
      4: '#f97316',
      5: '#ef4444',
    };
    return colors[zone] || '#6b7280';
  };

  const getZoneName = (zone: number): string => {
    const names: Record<number, string> = {
      1: 'Rest',
      2: 'Fat Burn',
      3: 'Cardio',
      4: 'Hard',
      5: 'Peak',
    };
    return names[zone] || 'Normal';
  };

  const getIntensityEmoji = (intensity: string): string => {
    const emojis: Record<string, string> = {
      'rest': '😴',
      'walking': '🚶',
      'jogging': '🏃',
      'running': '🏃‍♂️',
      'sprinting': '💨',
    };
    return emojis[intensity] || '🚶';
  };

  const getIntensityColor = (intensity: string): string => {
    const colors: Record<string, string> = {
      'rest': 'text-gray-500',
      'walking': 'text-blue-500',
      'jogging': 'text-green-500',
      'running': 'text-orange-500',
      'sprinting': 'text-red-500',
    };
    return colors[intensity] || 'text-gray-500';
  };

  return (
    <div className="space-y-4">
      {/* Main Step Counter Ring */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-5 text-white shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold">Daily Steps</h3>
            <p className="text-blue-200 text-xs">
              {isStepTracking ? (
                isRealMovement ? '🟢 Real movement detected' : '🟡 No movement detected'
              ) : '⚫ Tracking inactive'}
            </p>
          </div>
          {!isStepTracking ? (
            <button
              onClick={handleStartTracking}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-colors"
            >
              Start Tracking
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-lg">
              <span className={`text-sm ${getIntensityColor(activityIntensity)}`}>
                {getIntensityEmoji(activityIntensity)}
              </span>
              <span className="text-xs font-medium capitalize">{activityIntensity}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-5">
          {/* Ring */}
          <div className="relative w-28 h-28 flex-shrink-0">
            <svg width="112" height="112" className="-rotate-90">
              <circle
                cx="56"
                cy="56"
                r="45"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="56"
                cy="56"
                r="45"
                stroke="white"
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold">{currentSteps.toLocaleString()}</span>
              <span className="text-[9px] text-blue-200">of {stepGoal.toLocaleString()}</span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex-1 space-y-2.5">
            <div className="bg-white/10 rounded-xl px-3 py-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-blue-200">🔥 Calories</span>
                <span className="text-sm font-bold">{todayCalories}</span>
              </div>
            </div>
            <div className="bg-white/10 rounded-xl px-3 py-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-blue-200">📏 Distance</span>
                <span className="text-sm font-bold">{currentDistance.toFixed(2)} km</span>
              </div>
            </div>
            <div className="bg-white/10 rounded-xl px-3 py-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-blue-200">⏱️ Active</span>
                <span className="text-sm font-bold">{Math.floor(currentActiveMinutes)} min</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-[11px] text-blue-200 mb-1">
            <span>{Math.round(stepProgress)}% complete</span>
            <span>{Math.max(0, stepGoal - currentSteps).toLocaleString()} steps to go</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${stepProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Detection Quality Card */}
      {isStepTracking && (
        <div className={`rounded-2xl p-4 border transition-colors ${
          isRealMovement 
            ? 'bg-green-50 border-green-200' 
            : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-gray-900">Detection Quality</h4>
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
              isRealMovement 
                ? 'bg-green-100 text-green-700' 
                : 'bg-gray-200 text-gray-600'
            }`}>
              <span className={`w-2 h-2 rounded-full ${
                isRealMovement ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
              }`} />
              {isRealMovement ? 'Active' : 'Idle'}
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            {/* Confidence */}
            <div className="text-center">
              <div className="relative w-12 h-12 mx-auto mb-1">
                <svg width="48" height="48" className="-rotate-90">
                  <circle cx="24" cy="24" r="18" stroke="#e5e7eb" strokeWidth="4" fill="none" />
                  <circle
                    cx="24"
                    cy="24"
                    r="18"
                    stroke={stepConfidence > 70 ? '#22c55e' : stepConfidence > 40 ? '#eab308' : '#ef4444'}
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 18}
                    strokeDashoffset={(2 * Math.PI * 18) * (1 - stepConfidence / 100)}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold">
                  {stepConfidence}%
                </span>
              </div>
              <p className="text-[9px] text-gray-500 font-medium">Confidence</p>
            </div>

            {/* Cadence */}
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-1 bg-blue-50 rounded-xl flex items-center justify-center">
                <div>
                  <p className="text-sm font-bold text-blue-700">{cadence}</p>
                  <p className="text-[8px] text-blue-500">spm</p>
                </div>
              </div>
              <p className="text-[9px] text-gray-500 font-medium">Cadence</p>
            </div>

            {/* Activity */}
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-1 bg-purple-50 rounded-xl flex items-center justify-center">
                <span className="text-xl">{getIntensityEmoji(activityIntensity)}</span>
              </div>
              <p className="text-[9px] text-gray-500 font-medium capitalize">{activityIntensity}</p>
            </div>
          </div>

          {/* Smart Detection Info */}
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-start gap-2">
              <span className="text-xs mt-0.5">🧠</span>
              <p className="text-[10px] text-gray-500 leading-relaxed">
                <strong className="text-gray-700">Smart Detection:</strong> Only counts real walking/running steps using 
                rhythm analysis and movement validation. Random phone movements are filtered out.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Heart Rate Card */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">❤️</span>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Heart Rate</h4>
              <p className="text-[10px] text-gray-500">
                {isHeartRateActive ? 'Live monitoring' : 'Inactive'}
              </p>
            </div>
          </div>
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              pulse ? 'scale-110' : ''
            }`}
            style={{
              background: `${getZoneColor(heartRateZone)}15`,
              color: getZoneColor(heartRateZone),
            }}
          >
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: getZoneColor(heartRateZone) }}
            />
            {getZoneName(heartRateZone)}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div>
            <span
              className={`text-5xl font-bold transition-transform ${pulse ? 'scale-110' : ''}`}
              style={{ color: getZoneColor(heartRateZone) }}
            >
              {currentHeartRate}
            </span>
            <span className="text-gray-400 text-sm ml-1">bpm</span>
          </div>

          <div className="flex-1">
            <div className="flex h-3 rounded-full overflow-hidden gap-0.5 mb-2">
              {[1, 2, 3, 4, 5].map((zone) => (
                <div
                  key={zone}
                  className={`h-full rounded-full transition-all duration-500 ${
                    heartRateZone >= zone ? 'opacity-100' : 'opacity-20'
                  }`}
                  style={{ background: getZoneColor(zone), flex: 1 }}
                />
              ))}
            </div>
            <div className="flex justify-between text-[9px] text-gray-400">
              <span>60</span>
              <span>100</span>
              <span>130</span>
              <span>160</span>
              <span>190+</span>
            </div>
          </div>
        </div>
      </div>

      {/* Device Info */}
      {!isMotionSupported && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-xs text-yellow-700 flex items-start gap-2">
          <span>⚠️</span>
          <div>
            <p className="font-semibold mb-1">Desktop Mode</p>
            <p className="text-[11px]">
              Device motion sensor not detected. Steps are being simulated for demo. 
              Open on a phone with accelerometer for real step tracking.
            </p>
          </div>
        </div>
      )}

      {/* How It Works */}
      {!isStepTracking && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 mb-3">🎯 Accurate Step Tracking</h3>
          <div className="space-y-3">
            {[
              { icon: '📱', title: 'Hold Your Phone', desc: 'Keep in pocket or hand while walking' },
              { icon: '🧠', title: 'Smart Detection', desc: 'Filters out random movements, only counts real steps' },
              { icon: '📊', title: 'Rhythm Analysis', desc: 'Validates consistent walking/running patterns' },
              { icon: '🔥', title: 'Accurate Calories', desc: 'Based on activity intensity and heart rate' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="text-lg">{item.icon}</span>
                <div>
                  <p className="text-xs font-semibold text-gray-900">{item.title}</p>
                  <p className="text-[10px] text-gray-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

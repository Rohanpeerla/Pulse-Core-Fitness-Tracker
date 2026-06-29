import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useFitness } from '../context/FitnessContext';

const WORKOUT_TYPES = [
  { type: 'Running', icon: '🏃', color: 'from-blue-500 to-blue-600' },
  { type: 'Walking', icon: '🚶', color: 'from-green-500 to-emerald-600' },
  { type: 'Cycling', icon: '🚴', color: 'from-orange-500 to-amber-600' },
  { type: 'HIIT', icon: '⚡', color: 'from-red-500 to-rose-600' },
  { type: 'Strength Training', icon: '🏋️', color: 'from-purple-500 to-violet-600' },
  { type: 'Yoga', icon: '🧘', color: 'from-teal-500 to-cyan-600' },
  { type: 'Swimming', icon: '🏊', color: 'from-sky-500 to-blue-600' },
  { type: 'Boxing', icon: '🥊', color: 'from-rose-500 to-pink-600' },
  { type: 'Dance', icon: '💃', color: 'from-fuchsia-500 to-purple-600' },
];

const formatTime = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// Workout selection component - isolated to prevent re-renders
const WorkoutSelector = React.memo(({ onSelect, onCancel }: { 
  onSelect: (type: string, icon: string) => void;
  onCancel: () => void;
}) => {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-gray-900">Start Workout</h3>
        <button
          onClick={onCancel}
          className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
          type="button"
        >
          ✕
        </button>
      </div>
      <p className="text-sm text-gray-500 mb-4">Choose your activity type</p>
      <div className="grid grid-cols-3 gap-3">
        {WORKOUT_TYPES.map((w) => (
          <button
            key={w.type}
            onClick={() => onSelect(w.type, w.icon)}
            className={`bg-gradient-to-br ${w.color} rounded-2xl p-4 text-white text-center shadow-lg hover:opacity-90 active:scale-95 transition-all`}
            type="button"
          >
            <span className="text-3xl block mb-2">{w.icon}</span>
            <span className="text-xs font-semibold">{w.type}</span>
          </button>
        ))}
      </div>
    </div>
  );
});

WorkoutSelector.displayName = 'WorkoutSelector';

// Main WorkoutPlayer component
export const WorkoutPlayer: React.FC = () => {
  const fitness = useFitness();
  const { 
    workoutHistory,
    isStepTracking,
    isHeartRateActive,
    startStepTracking,
    startHeartRateTracking,
    hasMotionPermission,
    requestMotionPermission,
    isMotionSupported,
  } = fitness;
  
  // Use a single view state with string
  const [currentView, setCurrentView] = useState<string>('default');
  const [selectedWorkout, setSelectedWorkout] = useState<{type: string; icon: string} | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [completedStats, setCompletedStats] = useState<any>(null);
  
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const totalPausedRef = useRef<number>(0);
  const initRef = useRef<boolean>(false);

  // Initialize tracking once on mount
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    const initTracking = async () => {
      if (!isStepTracking) {
        if (isMotionSupported && !hasMotionPermission) {
          await requestMotionPermission();
        }
        startStepTracking();
      }
      if (!isHeartRateActive) {
        startHeartRateTracking();
      }
    };
    initTracking();
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Handle start workout button click
  const handleStartClick = useCallback(() => {
    setCurrentView('select');
  }, []);

  // Handle workout selection
  const handleSelectWorkout = useCallback((type: string, icon: string) => {
    setSelectedWorkout({ type, icon });
    setCurrentView('active');
    setIsPaused(false);
    setElapsedTime(0);
    startTimeRef.current = Date.now();
    totalPausedRef.current = 0;
    pausedTimeRef.current = 0;
    
    // Start the workout in context
    fitness.startWorkout(type, icon);
    
    // Start local timer
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
  }, [fitness]);

  // Handle cancel selection
  const handleCancelSelect = useCallback(() => {
    setCurrentView('default');
  }, []);

  // Handle pause
  const handlePause = useCallback(() => {
    setIsPaused(true);
    pausedTimeRef.current = Date.now();
    fitness.pauseWorkout();
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [fitness]);

  // Handle resume
  const handleResume = useCallback(() => {
    setIsPaused(false);
    if (pausedTimeRef.current > 0) {
      totalPausedRef.current += Date.now() - pausedTimeRef.current;
      pausedTimeRef.current = 0;
    }
    fitness.resumeWorkout();
    
    timerRef.current = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
  }, [fitness]);

  // Handle end workout
  const handleEndWorkout = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    const stats = {
      type: selectedWorkout?.type || 'Workout',
      icon: selectedWorkout?.icon || '🏃',
      duration: elapsedTime,
      calories: fitness.todayCalories,
      heartRate: fitness.currentHeartRate,
      steps: fitness.currentSteps,
      distance: fitness.currentDistance,
    };
    
    setCompletedStats(stats);
    fitness.endWorkout();
    setCurrentView('summary');
  }, [selectedWorkout, elapsedTime, fitness]);

  // Handle done (after summary)
  const handleDone = useCallback(() => {
    setCompletedStats(null);
    setSelectedWorkout(null);
    setCurrentView('default');
  }, []);

  // Memoize the heart rate zone color
  const heartRateColor = useMemo(() => {
    const zone = fitness.heartRateZone;
    const colors: Record<number, string> = {
      1: '#3b82f6',
      2: '#22c55e',
      3: '#eab308',
      4: '#f97316',
      5: '#ef4444',
    };
    return colors[zone] || '#6b7280';
  }, [fitness.heartRateZone]);

  const heartRateZoneName = useMemo(() => {
    const zone = fitness.heartRateZone;
    const names: Record<number, string> = {
      1: 'Rest',
      2: 'Fat Burn',
      3: 'Cardio',
      4: 'Hard',
      5: 'Peak',
    };
    return names[zone] || 'Normal';
  }, [fitness.heartRateZone]);

  // RENDER: Workout Selection
  if (currentView === 'select') {
    return <WorkoutSelector onSelect={handleSelectWorkout} onCancel={handleCancelSelect} />;
  }

  // RENDER: Workout Summary
  if (currentView === 'summary' && completedStats) {
    return (
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="text-center mb-6">
          <span className="text-5xl mb-3 block">🎉</span>
          <h3 className="text-xl font-bold text-gray-900">Workout Complete!</h3>
          <p className="text-sm text-gray-500">Great job on your {completedStats.type} session</p>
        </div>
        
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <span className="text-2xl">⏱️</span>
            <p className="text-2xl font-bold text-blue-700 mt-1">{formatTime(completedStats.duration)}</p>
            <p className="text-xs text-blue-500">Duration</p>
          </div>
          <div className="bg-orange-50 rounded-xl p-4 text-center">
            <span className="text-2xl">🔥</span>
            <p className="text-2xl font-bold text-orange-700 mt-1">{completedStats.calories}</p>
            <p className="text-xs text-orange-500">Calories</p>
          </div>
          <div className="bg-red-50 rounded-xl p-4 text-center">
            <span className="text-2xl">❤️</span>
            <p className="text-2xl font-bold text-red-700 mt-1">{completedStats.heartRate}</p>
            <p className="text-xs text-red-500">Heart Rate</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 text-center">
            <span className="text-2xl">👣</span>
            <p className="text-2xl font-bold text-green-700 mt-1">{completedStats.steps.toLocaleString()}</p>
            <p className="text-xs text-green-500">Steps</p>
          </div>
        </div>

        <button
          onClick={handleDone}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3.5 rounded-xl font-semibold text-sm shadow-lg active:scale-[0.98] transition-transform"
          type="button"
        >
          Done
        </button>
      </div>
    );
  }

  // RENDER: Active Workout
  if (currentView === 'active' && selectedWorkout) {
    return (
      <div className="space-y-4">
        {/* Timer Card */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-5 text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{selectedWorkout.icon}</span>
              <div>
                <h3 className="font-bold">{selectedWorkout.type}</h3>
                <p className="text-xs text-gray-400">
                  {isPaused ? '⏸ Paused' : '🔴 Recording'}
                </p>
              </div>
            </div>
            {isPaused && (
              <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-semibold animate-pulse">
                PAUSED
              </span>
            )}
          </div>

          <div className="text-center py-6">
            <p className="text-6xl font-mono font-bold tracking-wider">
              {formatTime(elapsedTime)}
            </p>
            <p className="text-gray-400 text-sm mt-2">
              {isPaused ? 'Tap resume to continue' : 'Keep going! 💪'}
            </p>
          </div>

          <div className="flex items-center justify-center gap-4">
            <button
              onClick={handleEndWorkout}
              className="w-14 h-14 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center text-xl hover:bg-red-500/30 transition-colors active:scale-95"
              type="button"
            >
              ⏹
            </button>
            <button
              onClick={isPaused ? handleResume : handlePause}
              className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl shadow-2xl active:scale-95 transition-all ${
                isPaused
                  ? 'bg-green-500 hover:bg-green-600'
                  : 'bg-yellow-500 hover:bg-yellow-600'
              }`}
              type="button"
            >
              {isPaused ? '▶️' : '⏸'}
            </button>
            <div className="w-14 h-14" />
          </div>
        </div>

        {/* Heart Rate */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-gray-900">Heart Rate</h4>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: heartRateColor }} />
              <span className="text-xs font-medium" style={{ color: heartRateColor }}>
                {heartRateZoneName} (Zone {fitness.heartRateZone})
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div>
              <span className="text-5xl font-bold" style={{ color: heartRateColor }}>
                {fitness.currentHeartRate}
              </span>
              <span className="text-gray-400 text-sm ml-1">bpm</span>
            </div>
            <div className="flex-1">
              <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
                {[1, 2, 3, 4, 5].map((zone) => (
                  <div
                    key={zone}
                    className={`h-full rounded-full transition-all duration-300 ${
                      fitness.heartRateZone >= zone ? 'opacity-100' : 'opacity-20'
                    }`}
                    style={{ 
                      background: ['#3b82f6', '#22c55e', '#eab308', '#f97316', '#ef4444'][zone - 1], 
                      flex: 1 
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Live Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
            <span className="text-xl">🔥</span>
            <p className="text-xl font-bold text-orange-600 mt-1">{fitness.todayCalories}</p>
            <p className="text-[10px] text-gray-500">Calories</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
            <span className="text-xl">👣</span>
            <p className="text-xl font-bold text-blue-600 mt-1">{fitness.currentSteps.toLocaleString()}</p>
            <p className="text-[10px] text-gray-500">Steps</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
            <span className="text-xl">📏</span>
            <p className="text-xl font-bold text-green-600 mt-1">{fitness.currentDistance.toFixed(2)}</p>
            <p className="text-[10px] text-gray-500">km</p>
          </div>
        </div>
      </div>
    );
  }

  // RENDER: Default - Start Button
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/25">
          <span className="text-3xl">🏃</span>
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-1">Start a Workout</h3>
        <p className="text-sm text-gray-500 mb-5">Track your activity in real-time</p>
        <button
          onClick={handleStartClick}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-bold text-base shadow-lg shadow-blue-500/25 active:scale-[0.98] transition-transform"
          type="button"
        >
          🚀 Start Workout
        </button>
      </div>
      
      {/* Recent Workouts */}
      {workoutHistory.length > 0 && (
        <div className="mt-5 pt-5 border-t border-gray-100">
          <p className="text-xs font-semibold text-gray-500 mb-3">RECENT WORKOUTS</p>
          <div className="space-y-2">
            {workoutHistory.slice(0, 3).map((w) => (
              <div key={w.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                <span className="text-xl">{w.icon}</span>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-gray-900">{w.type}</p>
                  <p className="text-[10px] text-gray-500">{w.duration} min</p>
                </div>
                <span className="text-xs font-bold text-orange-600">{w.caloriesBurned} cal</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

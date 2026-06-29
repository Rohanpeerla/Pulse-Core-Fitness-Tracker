import React, { useState, useEffect } from 'react';
import { sleepDetector } from '../utils/SleepDetector';

interface SleepSession {
  id: string;
  date: string;
  startTime: number;
  endTime: number;
  duration: number;
  quality: number;
  deepSleepPercent: number;
  lightSleepPercent: number;
  awakenings: number;
}

export const AutoSleepTracker: React.FC = () => {
  const [lastSleep, setLastSleep] = useState<SleepSession | null>(null);
  const [weeklyAvg, setWeeklyAvg] = useState(0);
  const [isSleeping, setIsSleeping] = useState(false);
  const [sleepHistory, setSleepHistory] = useState<SleepSession[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    // Load initial data
    const load = () => {
      setLastSleep(sleepDetector.getLastNightSleep());
      setWeeklyAvg(sleepDetector.getWeeklyAverage());
      setIsSleeping(sleepDetector.isCurrentlySleeping());
      setSleepHistory(sleepDetector.getSleepHistory(7));
    };

    load();

    // Set up callback for new sleep detection
    sleepDetector.setOnSleepDetected((session) => {
      setLastSleep(session);
      setWeeklyAvg(sleepDetector.getWeeklyAverage());
      setSleepHistory(sleepDetector.getSleepHistory(7));
    });

    // Refresh periodically
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, []);

  const getQualityEmoji = (q: number): string => {
    const emojis: Record<number, string> = { 1: '😫', 2: '😔', 3: '😐', 4: '😊', 5: '😴' };
    return emojis[q] || '😐';
  };

  const getQualityLabel = (q: number): string => {
    const labels: Record<number, string> = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Great', 5: 'Excellent' };
    return labels[q] || 'Good';
  };

  const getQualityColor = (q: number): string => {
    const colors: Record<number, string> = { 1: 'text-red-400', 2: 'text-orange-400', 3: 'text-yellow-400', 4: 'text-green-400', 5: 'text-emerald-400' };
    return colors[q] || 'text-yellow-400';
  };

  const formatTime = (timestamp: number): string => {
    return new Date(timestamp).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const SLEEP_GOAL = 8;

  if (showHistory) {
    return (
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 text-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Sleep History</h3>
          <button 
            onClick={() => setShowHistory(false)}
            className="text-xs bg-white/20 px-3 py-1 rounded-full"
          >
            Back
          </button>
        </div>

        {sleepHistory.length === 0 ? (
          <div className="text-center py-8">
            <span className="text-4xl block mb-3">🌙</span>
            <p className="text-indigo-200">No sleep data yet</p>
            <p className="text-indigo-300 text-xs mt-1">Sleep will be tracked automatically</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sleepHistory.map((session) => (
              <div key={session.id} className="bg-white/10 rounded-xl p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-indigo-200">
                    {new Date(session.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </span>
                  <span className="text-lg">{getQualityEmoji(session.quality)}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-2xl font-bold">{session.duration}h</p>
                    <p className="text-[10px] text-indigo-200">{getQualityLabel(session.quality)}</p>
                  </div>
                  <div className="flex-1 text-right">
                    <p className="text-xs text-indigo-200">
                      {formatTime(session.startTime)} → {formatTime(session.endTime)}
                    </p>
                    <p className="text-[10px] text-indigo-300">
                      {session.awakenings} awakenings
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 text-white">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-lg">Sleep</h3>
          <p className="text-indigo-200 text-xs">
            {isSleeping ? 'Currently sleeping... 💤' : 'Auto-tracked'}
          </p>
        </div>
        <span className="text-3xl">🌙</span>
      </div>

      {isSleeping && (
        <div className="bg-white/10 rounded-xl p-4 mb-4 text-center animate-pulse">
          <span className="text-4xl block mb-2">💤</span>
          <p className="font-semibold">Sleep in progress</p>
          <p className="text-xs text-indigo-200">Tracking automatically...</p>
        </div>
      )}

      {lastSleep ? (
        <>
          {/* Last Night Summary */}
          <div className="mb-4">
            <div className="flex items-center gap-4 mb-3">
              <div className="flex-1">
                <p className="text-4xl font-bold">{lastSleep.duration}h</p>
                <p className="text-xs text-indigo-200">Last night</p>
              </div>
              <div className="text-center">
                <span className="text-4xl block mb-1">{getQualityEmoji(lastSleep.quality)}</span>
                <p className={`text-xs font-semibold ${getQualityColor(lastSleep.quality)}`}>
                  {getQualityLabel(lastSleep.quality)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs text-indigo-200">
              <span>🛏️ {formatTime(lastSleep.startTime)}</span>
              <span>→</span>
              <span>☀️ {formatTime(lastSleep.endTime)}</span>
            </div>
          </div>

          {/* Sleep Stages */}
          <div className="bg-white/10 rounded-xl p-3 mb-4">
            <p className="text-xs text-indigo-200 mb-2">Sleep Stages</p>
            <div className="flex h-3 rounded-full overflow-hidden mb-2">
              <div className="bg-blue-300" style={{ width: `${lastSleep.deepSleepPercent}%` }} />
              <div className="bg-indigo-300" style={{ width: `${lastSleep.lightSleepPercent}%` }} />
            </div>
            <div className="flex justify-between text-[10px]">
              <span>🔵 Deep {lastSleep.deepSleepPercent}%</span>
              <span>🟣 Light {lastSleep.lightSleepPercent}%</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="bg-white/10 rounded-lg p-2 text-center">
              <p className="text-lg font-bold">{lastSleep.duration}h</p>
              <p className="text-[9px] text-indigo-200">Duration</p>
            </div>
            <div className="bg-white/10 rounded-lg p-2 text-center">
              <p className="text-lg font-bold">{weeklyAvg}h</p>
              <p className="text-[9px] text-indigo-200">Avg</p>
            </div>
            <div className="bg-white/10 rounded-lg p-2 text-center">
              <p className="text-lg font-bold">{lastSleep.awakenings}</p>
              <p className="text-[9px] text-indigo-200">Awake</p>
            </div>
          </div>

          {/* Goal Progress */}
          <div className="bg-white/10 rounded-xl p-3 mb-4">
            <div className="flex justify-between text-xs mb-1">
              <span>Sleep Goal</span>
              <span>{lastSleep.duration} / {SLEEP_GOAL}h</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all"
                style={{ width: `${Math.min((lastSleep.duration / SLEEP_GOAL) * 100, 100)}%` }}
              />
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-6">
          <span className="text-5xl block mb-3">😴</span>
          <p className="font-semibold mb-1">No sleep data yet</p>
          <p className="text-xs text-indigo-200">
            Sleep will be tracked automatically when you're inactive at night
          </p>
        </div>
      )}

      {/* Auto-tracking info */}
      <div className="bg-white/5 rounded-xl p-3 mb-4">
        <div className="flex items-start gap-2">
          <span className="text-xs mt-0.5">🤖</span>
          <div>
            <p className="text-xs font-semibold">Auto-Detection Active</p>
            <p className="text-[10px] text-indigo-200 mt-0.5">
              Sleep is tracked automatically based on movement and time of day (9PM - 10AM)
            </p>
          </div>
        </div>
      </div>

      {/* History Button */}
      <button
        onClick={() => setShowHistory(true)}
        className="w-full bg-white/20 hover:bg-white/30 py-3 rounded-xl font-semibold text-sm transition-colors"
      >
        View History 📊
      </button>
    </div>
  );
};

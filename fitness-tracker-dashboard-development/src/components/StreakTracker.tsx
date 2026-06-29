import React, { useState, useEffect } from 'react';

export const StreakTracker: React.FC = () => {
  const [streakData, setStreakData] = useState<{ current: number; best: number; lastActive: string }>(() => {
    const saved = localStorage.getItem('fittracker_streak');
    return saved ? JSON.parse(saved) : { current: 0, best: 0, lastActive: '' };
  });

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  useEffect(() => {
    if (streakData.lastActive !== today && streakData.lastActive !== yesterday && streakData.lastActive !== '') {
      setStreakData(prev => ({ ...prev, current: 0 }));
    }
  }, []);

  useEffect(() => {
    if (streakData.lastActive !== today) {
      const timer = setTimeout(() => {
        setStreakData(prev => {
          const isConsecutive = prev.lastActive === yesterday || prev.lastActive === today;
          const newCurrent = prev.lastActive === today ? prev.current : (isConsecutive ? prev.current + 1 : 1);
          const newData = { current: newCurrent, best: Math.max(prev.best, newCurrent), lastActive: today };
          localStorage.setItem('fittracker_streak', JSON.stringify(newData));
          return newData;
        });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const getWeekDays = () => {
    const days = [];
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const todayIndex = new Date().getDay();
    for (let i = 6; i >= 0; i--) {
      const dateStr = new Date(Date.now() - i * 86400000).toISOString().split('T')[0];
      days.push({
        name: dayNames[(todayIndex - i + 7) % 7],
        isActive: dateStr <= streakData.lastActive && dateStr >= new Date(Date.now() - streakData.current * 86400000).toISOString().split('T')[0],
        isToday: i === 0,
      });
    }
    return days;
  };

  return (
    <div className="bg-gradient-to-br from-orange-600 to-red-700 rounded-2xl p-5 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-xl" />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-lg">Daily Streak</h3>
            <p className="text-orange-200 text-xs">Keep it going! 🔥</p>
          </div>
          <span className="text-4xl">🔥</span>
        </div>

        <div className="text-center mb-5">
          <p className="text-6xl font-bold">{streakData.current}</p>
          <p className="text-orange-200 text-sm">day streak</p>
        </div>

        <div className="flex justify-between mb-5">
          {getWeekDays().map((day, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className="text-xs text-orange-200">{day.name}</span>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                day.isActive ? 'bg-white text-orange-600' : day.isToday ? 'bg-white/20 border-2 border-white' : 'bg-white/10'
              }`}>
                {day.isActive ? '✓' : ''}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold">{streakData.current}</p>
            <p className="text-[10px] text-orange-200">Current</p>
          </div>
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold">{streakData.best}</p>
            <p className="text-[10px] text-orange-200">Best</p>
          </div>
        </div>

        <div className="mt-4 text-center">
          {streakData.current >= 7 ? <p className="text-sm text-orange-100">🏆 Amazing! Over a week!</p>
            : streakData.current >= 3 ? <p className="text-sm text-orange-100">💪 Keep pushing!</p>
            : streakData.current >= 1 ? <p className="text-sm text-orange-100">⭐ Good start!</p>
            : <p className="text-sm text-orange-100">🎯 Start your streak!</p>}
        </div>
      </div>
    </div>
  );
};

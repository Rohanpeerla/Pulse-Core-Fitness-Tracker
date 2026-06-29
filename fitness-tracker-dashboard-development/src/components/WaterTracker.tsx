import React, { useState, useEffect } from 'react';

const GLASS_SIZE = 250;
const DAILY_GOAL = 2000;

export const WaterTracker: React.FC = () => {
  const [glasses, setGlasses] = useState<number[]>(() => {
    const saved = localStorage.getItem('fittracker_water');
    if (saved) {
      const data = JSON.parse(saved);
      if (new Date(data.date).toDateString() === new Date().toDateString()) return data.glasses || [];
    }
    return [];
  });

  const totalMl = glasses.length * GLASS_SIZE;
  const progress = Math.min((totalMl / DAILY_GOAL) * 100, 100);

  useEffect(() => {
    localStorage.setItem('fittracker_water', JSON.stringify({ glasses, date: new Date().toISOString() }));
  }, [glasses]);

  return (
    <div className="bg-gradient-to-br from-cyan-600 to-blue-700 rounded-2xl p-5 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-xl" />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-lg">Water Intake</h3>
            <p className="text-cyan-200 text-xs">Stay hydrated! 💧</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">{totalMl} ml</p>
            <p className="text-cyan-200 text-xs">of {DAILY_GOAL} ml</p>
          </div>
        </div>

        <div className="flex items-end justify-center gap-2 mb-4 h-20">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="relative w-7 h-16 bg-white/15 rounded-b-lg overflow-hidden border border-white/20">
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-2 bg-white/20 rounded-t-sm" />
              <div className="absolute bottom-0 left-0 right-0 bg-white/50 transition-all duration-500 rounded-b-md" style={{ height: i < glasses.length ? '100%' : '0%' }} />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-4 mb-4">
          <button onClick={() => glasses.length > 0 && setGlasses(glasses.slice(0, -1))} disabled={glasses.length === 0}
            className="w-12 h-12 bg-white/15 rounded-full flex items-center justify-center text-xl font-bold disabled:opacity-30 hover:bg-white/25 transition-colors active:scale-95">−</button>
          <div className="text-center px-4">
            <p className="text-3xl font-bold">{glasses.length}</p>
            <p className="text-xs text-cyan-200">glasses</p>
          </div>
          <button onClick={() => glasses.length < 12 && setGlasses([...glasses, Date.now()])} disabled={glasses.length >= 12}
            className="w-12 h-12 bg-white/15 rounded-full flex items-center justify-center text-xl font-bold disabled:opacity-30 hover:bg-white/25 transition-colors active:scale-95">+</button>
        </div>

        <div className="bg-white/15 rounded-full h-3 overflow-hidden">
          <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-center text-xs text-cyan-200 mt-2">
          {DAILY_GOAL - totalMl > 0 ? `${DAILY_GOAL - totalMl} ml remaining` : 'Goal reached! 🎉'}
        </p>
      </div>
    </div>
  );
};

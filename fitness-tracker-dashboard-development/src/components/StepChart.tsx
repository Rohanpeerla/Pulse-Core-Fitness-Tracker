import React from 'react';
import { useFitness } from '../context/FitnessContext';

export const StepChart: React.FC = () => {
  const { currentSteps, stepGoal } = useFitness();

  // Get day of week (0 = Sunday, 6 = Saturday)
  const today = new Date().getDay();
  const dayIndex = today === 0 ? 6 : today - 1; // Convert to Mon=0, Sun=6
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-2">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-gray-900">Daily Steps</h3>
          <p className="text-xs sm:text-sm text-gray-500">
            {currentSteps > 0 
              ? `${currentSteps.toLocaleString()} steps today`
              : 'Start tracking to see your steps'}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            Today
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-200" />
            Goal: {(stepGoal / 1000).toFixed(0)}k
          </span>
        </div>
      </div>

      {/* Weekly Bar Chart */}
      <div className="flex items-end justify-between gap-2 h-48">
        {days.map((day, i) => {
          const isToday = i === dayIndex;
          const height = isToday && currentSteps > 0
            ? Math.min((currentSteps / stepGoal) * 100, 100)
            : 0;
          
          return (
            <div key={day} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex-1 bg-gray-50 rounded-lg overflow-hidden flex flex-col justify-end">
                {isToday && currentSteps > 0 ? (
                  <div
                    className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all duration-700"
                    style={{ height: `${height}%` }}
                  />
                ) : (
                  <div className="w-full h-1 bg-gray-200 rounded-full" />
                )}
              </div>
              <div className="text-center">
                <span className={`text-[11px] font-medium block ${isToday ? 'text-blue-600' : 'text-gray-400'}`}>
                  {day}
                </span>
                {isToday && currentSteps > 0 && (
                  <span className="text-[9px] text-blue-500 font-semibold">
                    {(currentSteps / 1000).toFixed(1)}k
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats Row */}
      {currentSteps > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{currentSteps.toLocaleString()}</p>
            <p className="text-[10px] text-gray-500">Today</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">
              {Math.round((currentSteps / stepGoal) * 100)}%
            </p>
            <p className="text-[10px] text-gray-500">of Goal</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">
              {Math.max(0, stepGoal - currentSteps).toLocaleString()}
            </p>
            <p className="text-[10px] text-gray-500">Remaining</p>
          </div>
        </div>
      )}
    </div>
  );
};

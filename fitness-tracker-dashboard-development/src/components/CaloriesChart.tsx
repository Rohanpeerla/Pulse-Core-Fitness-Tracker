import React from 'react';
import { useFitness } from '../context/FitnessContext';

export const CaloriesChart: React.FC = () => {
  const { todayCalories, currentSteps, workoutHistory } = useFitness();
  
  // Calculate calories from different sources (estimates)
  const bmrCalories = Math.round(todayCalories * 0.6); // ~60% from BMR
  const activeCalories = Math.round(todayCalories * 0.25); // ~25% from activity
  const exerciseCalories = Math.round(todayCalories * 0.15); // ~15% from exercise
  
  const hasData = todayCalories > 0;

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-gray-900">Calories Burned</h3>
          <p className="text-xs sm:text-sm text-gray-500">
            {hasData ? 'Today\'s breakdown' : 'Start moving to burn calories'}
          </p>
        </div>
        <div className="text-right">
          <p className={`text-xl sm:text-2xl font-bold ${hasData ? 'text-orange-600' : 'text-gray-300'}`}>
            {todayCalories.toLocaleString()}
          </p>
          <p className="text-[10px] sm:text-xs text-gray-500">kcal today</p>
        </div>
      </div>

      {!hasData ? (
        <div className="text-center py-10 text-gray-400">
          <span className="text-4xl block mb-3">🔥</span>
          <p className="text-sm font-medium">No Calories Burned Yet</p>
          <p className="text-xs mt-1">Start walking or working out to burn calories</p>
        </div>
      ) : (
        <>
          {/* Calorie Breakdown Bar */}
          <div className="flex h-8 rounded-lg overflow-hidden mb-6 shadow-inner">
            {bmrCalories > 0 && (
              <div
                className="bg-yellow-400 flex items-center justify-center text-[10px] font-semibold text-yellow-900 transition-all duration-500"
                style={{ width: `${(bmrCalories / todayCalories) * 100}%` }}
              >
                BMR
              </div>
            )}
            {activeCalories > 0 && (
              <div
                className="bg-orange-400 flex items-center justify-center text-[10px] font-semibold text-orange-900 transition-all duration-500"
                style={{ width: `${(activeCalories / todayCalories) * 100}%` }}
              >
                Active
              </div>
            )}
            {exerciseCalories > 0 && (
              <div
                className="bg-red-400 flex items-center justify-center text-[10px] font-semibold text-red-900 transition-all duration-500"
                style={{ width: `${(exerciseCalories / todayCalories) * 100}%` }}
              >
                Exercise
              </div>
            )}
          </div>

          {/* Breakdown Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-yellow-50 rounded-xl">
              <div className="w-3 h-3 bg-yellow-400 rounded-full mx-auto mb-2" />
              <p className="text-lg font-bold text-gray-900">{bmrCalories}</p>
              <p className="text-[10px] text-gray-500">BMR</p>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-xl">
              <div className="w-3 h-3 bg-orange-400 rounded-full mx-auto mb-2" />
              <p className="text-lg font-bold text-gray-900">{activeCalories}</p>
              <p className="text-[10px] text-gray-500">Active</p>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-xl">
              <div className="w-3 h-3 bg-red-400 rounded-full mx-auto mb-2" />
              <p className="text-lg font-bold text-gray-900">{exerciseCalories}</p>
              <p className="text-[10px] text-gray-500">Exercise</p>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>👟 {currentSteps.toLocaleString()} steps</span>
            <span>🏋️ {workoutHistory.length} workouts</span>
          </div>
        </>
      )}
    </div>
  );
};

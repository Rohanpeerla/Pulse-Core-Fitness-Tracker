import React from 'react';
import { useFitness } from '../context/FitnessContext';

interface WeeklyGoal {
  label: string;
  current: number;
  target: number;
  unit: string;
  icon: string;
}

export const WeeklyProgress: React.FC = () => {
  const { currentSteps, todayCalories, currentDistance, workoutHistory } = useFitness();

  // Calculate weekly stats from actual data
  const weeklyGoals: WeeklyGoal[] = [
    { label: 'Steps', current: currentSteps, target: 10000, unit: 'steps', icon: '👟' },
    { label: 'Calories', current: todayCalories, target: 500, unit: 'kcal', icon: '🔥' },
    { label: 'Distance', current: currentDistance, target: 5, unit: 'km', icon: '📏' },
    { label: 'Workouts', current: workoutHistory.length, target: 3, unit: 'sessions', icon: '🏋️' },
  ];

  const goalsCompleted = weeklyGoals.filter((g) => g.current >= g.target).length;
  const totalProgress = weeklyGoals.reduce((sum, g) => sum + Math.min((g.current / g.target) * 100, 100), 0) / weeklyGoals.length;

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-gray-900">Today's Progress</h3>
          <p className="text-xs sm:text-sm text-gray-500">
            {goalsCompleted > 0 
              ? `${goalsCompleted}/${weeklyGoals.length} goals achieved 🎯`
              : 'Start tracking to achieve your goals'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-blue-600">{Math.round(totalProgress)}%</p>
          <p className="text-[10px] text-gray-500">Overall</p>
        </div>
      </div>

      {/* Goal Progress Bars */}
      <div className="space-y-4">
        {weeklyGoals.map((goal) => {
          const pct = Math.min(Math.round((goal.current / goal.target) * 100), 100);
          const exceeded = goal.current >= goal.target;
          
          return (
            <div key={goal.label}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{goal.icon}</span>
                  <span className="text-sm font-medium text-gray-700">{goal.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">
                    {goal.current.toLocaleString(undefined, { maximumFractionDigits: 1 })} / {goal.target.toLocaleString()} {goal.unit}
                  </span>
                  {exceeded && (
                    <span className="text-green-500 text-xs font-bold">✓</span>
                  )}
                </div>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    exceeded
                      ? 'bg-gradient-to-r from-green-400 to-emerald-500'
                      : pct > 0 
                        ? 'bg-gradient-to-r from-blue-400 to-blue-600'
                        : 'bg-gray-200'
                  }`}
                  style={{ width: `${Math.max(pct, 0)}%` }}
                />
              </div>
              {pct === 0 && (
                <p className="text-[10px] text-gray-400 mt-1">Not started yet</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Motivational Message */}
      {currentSteps === 0 && todayCalories === 0 && workoutHistory.length === 0 ? (
        <div className="mt-5 pt-4 border-t border-gray-100 text-center">
          <span className="text-3xl block mb-2">🌟</span>
          <p className="text-sm font-medium text-gray-700">Ready to start?</p>
          <p className="text-xs text-gray-500 mt-1">
            Begin tracking your activity to see your progress here
          </p>
        </div>
      ) : totalProgress >= 100 ? (
        <div className="mt-5 pt-4 border-t border-gray-100 text-center">
          <span className="text-3xl block mb-2">🎉</span>
          <p className="text-sm font-medium text-green-700">Amazing work!</p>
          <p className="text-xs text-gray-500 mt-1">
            You've achieved all your goals for today
          </p>
        </div>
      ) : totalProgress >= 50 ? (
        <div className="mt-5 pt-4 border-t border-gray-100 text-center">
          <span className="text-3xl block mb-2">💪</span>
          <p className="text-sm font-medium text-gray-700">Keep going!</p>
          <p className="text-xs text-gray-500 mt-1">
            You're making great progress today
          </p>
        </div>
      ) : null}
    </div>
  );
};

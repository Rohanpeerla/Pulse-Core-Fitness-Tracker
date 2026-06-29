import React from 'react';
import { useFitness } from '../context/FitnessContext';

const intensityColors: Record<string, { bg: string; text: string }> = {
  Low: { bg: 'bg-blue-100', text: 'text-blue-700' },
  Medium: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  High: { bg: 'bg-orange-100', text: 'text-orange-700' },
  'Very High': { bg: 'bg-red-100', text: 'text-red-700' },
};

export const WorkoutHistory: React.FC = () => {
  const { workoutHistory } = useFitness();

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-gray-900">Workout History</h3>
          <p className="text-xs sm:text-sm text-gray-500">
            {workoutHistory.length > 0 ? `${workoutHistory.length} sessions` : 'No workouts yet'}
          </p>
        </div>
      </div>

      {workoutHistory.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <span className="text-4xl block mb-3">🏋️</span>
          <p className="text-sm font-medium">No Workouts Yet</p>
          <p className="text-xs mt-1">Start a workout to see your history here</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
          {workoutHistory.map((workout) => {
            const colors = intensityColors[workout.intensity] || intensityColors.Medium;
            return (
              <div
                key={workout.id}
                className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-gray-50 transition-colors group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  {workout.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-gray-900">{workout.type}</p>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
                      {workout.intensity}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {workout.endTime 
                      ? new Date(workout.endTime).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : 'In progress'}
                  </p>
                </div>

                <div className="flex items-center gap-5 text-right">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{workout.duration}m</p>
                    <p className="text-[10px] text-gray-400">Duration</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-orange-600">{workout.caloriesBurned}</p>
                    <p className="text-[10px] text-gray-400">Cal</p>
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-bold text-red-500">{workout.heartRateAvg}</p>
                    <p className="text-[10px] text-gray-400">Avg BPM</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

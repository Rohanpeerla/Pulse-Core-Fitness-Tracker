import React from 'react';
import { useFitness } from '../context/FitnessContext';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: number;
  currentValue: number;
  unit: string;
  unlocked: boolean;
}

export const Achievements: React.FC = () => {
  const { currentSteps, todayCalories, workoutHistory, currentDistance } = useFitness();

  const achievements: Achievement[] = [
    {
      id: 'first_step',
      title: 'First Steps',
      description: 'Take your first 100 steps',
      icon: '👣',
      requirement: 100,
      currentValue: currentSteps,
      unit: 'steps',
      unlocked: currentSteps >= 100,
    },
    {
      id: 'step_master',
      title: 'Step Master',
      description: 'Reach 10,000 steps in a day',
      icon: '🏃',
      requirement: 10000,
      currentValue: currentSteps,
      unit: 'steps',
      unlocked: currentSteps >= 10000,
    },
    {
      id: 'calorie_burner',
      title: 'Calorie Burner',
      description: 'Burn 100 calories',
      icon: '🔥',
      requirement: 100,
      currentValue: todayCalories,
      unit: 'cal',
      unlocked: todayCalories >= 100,
    },
    {
      id: 'fire_starter',
      title: 'Fire Starter',
      description: 'Burn 500 calories in a day',
      icon: '🔥',
      requirement: 500,
      currentValue: todayCalories,
      unit: 'cal',
      unlocked: todayCalories >= 500,
    },
    {
      id: 'first_workout',
      title: 'Getting Started',
      description: 'Complete your first workout',
      icon: '⭐',
      requirement: 1,
      currentValue: workoutHistory.length,
      unit: 'workout',
      unlocked: workoutHistory.length >= 1,
    },
    {
      id: 'workout_streak',
      title: 'Workout Warrior',
      description: 'Complete 5 workouts',
      icon: '💪',
      requirement: 5,
      currentValue: workoutHistory.length,
      unit: 'workouts',
      unlocked: workoutHistory.length >= 5,
    },
    {
      id: 'distance_walker',
      title: 'Distance Walker',
      description: 'Walk 1 kilometer',
      icon: '🚶',
      requirement: 1,
      currentValue: currentDistance,
      unit: 'km',
      unlocked: currentDistance >= 1,
    },
    {
      id: 'marathon_spirit',
      title: 'Marathon Spirit',
      description: 'Walk 5 kilometers',
      icon: '🏅',
      requirement: 5,
      currentValue: currentDistance,
      unit: 'km',
      unlocked: currentDistance >= 5,
    },
  ];

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length;
  const progress = Math.round((unlockedCount / totalCount) * 100);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-lg text-gray-900">Achievements</h3>
          <p className="text-gray-500 text-xs">{unlockedCount}/{totalCount} unlocked</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-yellow-500">{progress}%</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-5">
        <div
          className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-2 gap-3">
        {achievements.map((achievement) => {
          const progressPct = Math.min((achievement.currentValue / achievement.requirement) * 100, 100);
          
          return (
            <div
              key={achievement.id}
              className={`relative rounded-xl p-4 transition-all ${
                achievement.unlocked
                  ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200'
                  : 'bg-gray-50 border border-gray-200'
              }`}
            >
              {/* Lock/Unlock Badge */}
              <div className="absolute top-2 right-2">
                {achievement.unlocked ? (
                  <span className="text-xs bg-yellow-400 text-white px-2 py-0.5 rounded-full font-bold">
                    ✓
                  </span>
                ) : (
                  <span className="text-xs bg-gray-300 text-white px-2 py-0.5 rounded-full">
                    🔒
                  </span>
                )}
              </div>

              <span className={`text-3xl ${achievement.unlocked ? '' : 'grayscale opacity-50'}`}>
                {achievement.icon}
              </span>
              <h4 className={`text-sm font-bold mt-2 ${achievement.unlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                {achievement.title}
              </h4>
              <p className="text-[10px] text-gray-500 mt-0.5">{achievement.description}</p>
              
              {!achievement.unlocked && (
                <div className="mt-2">
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gray-400 rounded-full"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="text-[9px] text-gray-400 mt-1">
                    {Math.round(achievement.currentValue)}/{achievement.requirement} {achievement.unit}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

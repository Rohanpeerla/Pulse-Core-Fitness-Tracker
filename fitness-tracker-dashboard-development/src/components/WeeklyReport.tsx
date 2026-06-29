import React from 'react';
import { useFitness } from '../context/FitnessContext';

export const WeeklyReport: React.FC = () => {
  const { currentSteps, todayCalories, currentDistance, workoutHistory } = useFitness();

  const score = Math.round(
    Math.min((currentSteps / 10000) * 30, 30) +
    Math.min((todayCalories / 500) * 25, 25) +
    Math.min((workoutHistory.length / 3) * 25, 25) +
    Math.min((currentDistance / 5) * 20, 20)
  );

  const getScoreInfo = (s: number) => {
    if (s >= 80) return { label: 'Excellent', color: 'text-emerald-400', emoji: '🏆' };
    if (s >= 60) return { label: 'Good', color: 'text-cyan-400', emoji: '💪' };
    if (s >= 40) return { label: 'Average', color: 'text-yellow-400', emoji: '👍' };
    if (s >= 20) return { label: 'Low', color: 'text-orange-400', emoji: '📈' };
    return { label: 'Start', color: 'text-slate-400', emoji: '🎯' };
  };

  const scoreInfo = getScoreInfo(score);
  const circumference = 2 * Math.PI * 56;

  const insights: { icon: string; text: string; type: 'good' | 'warning' | 'info' }[] = [];
  if (currentSteps >= 10000) insights.push({ icon: '👟', text: 'Step goal achieved!', type: 'good' });
  else if (currentSteps > 0) insights.push({ icon: '👟', text: `${(10000 - currentSteps).toLocaleString()} more steps to goal`, type: 'info' });
  if (workoutHistory.length >= 3) insights.push({ icon: '🏋️', text: 'Great workout frequency!', type: 'good' });
  else if (workoutHistory.length === 0) insights.push({ icon: '🏋️', text: 'Start a workout to improve', type: 'warning' });
  if (todayCalories >= 500) insights.push({ icon: '🔥', text: 'Great calorie burn!', type: 'good' });
  if (insights.length === 0) insights.push({ icon: '💡', text: 'Start tracking for insights', type: 'info' });

  return (
    <div className="dark-card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-lg text-white">Daily Report</h3>
          <p className="text-slate-400 text-xs">Your performance</p>
        </div>
        <span className="text-3xl">{scoreInfo.emoji}</span>
      </div>

      <div className="text-center mb-6">
        <div className="relative w-32 h-32 mx-auto mb-3">
          <svg width="128" height="128" className="-rotate-90">
            <circle cx="64" cy="64" r="56" stroke="#1e3a5f" strokeWidth="10" fill="none" />
            <circle cx="64" cy="64" r="56" stroke={score >= 60 ? '#00d4ff' : score >= 40 ? '#f59e0b' : '#f97316'}
              strokeWidth="10" fill="none" strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - score / 100)}
              className="transition-all duration-1000" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className={`text-3xl font-bold ${scoreInfo.color}`}>{score}</p>
            <p className="text-[10px] text-slate-500">points</p>
          </div>
        </div>
        <p className={`text-lg font-bold ${scoreInfo.color}`}>{scoreInfo.label}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { icon: '👟', value: currentSteps.toLocaleString(), label: 'Steps', color: 'cyan' },
          { icon: '🔥', value: todayCalories.toString(), label: 'Calories', color: 'orange' },
          { icon: '🏋️', value: workoutHistory.length.toString(), label: 'Workouts', color: 'purple' },
          { icon: '📏', value: `${currentDistance.toFixed(1)} km`, label: 'Distance', color: 'emerald' },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#111d35] rounded-xl p-3 text-center">
            <span className="text-xl">{stat.icon}</span>
            <p className="text-lg font-bold text-white mt-1">{stat.value}</p>
            <p className="text-[10px] text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div>
        <h4 className="text-sm font-semibold text-white mb-3">Insights</h4>
        <div className="space-y-2">
          {insights.map((insight, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-lg ${
              insight.type === 'good' ? 'bg-emerald-500/10 border border-emerald-500/20' :
              insight.type === 'warning' ? 'bg-yellow-500/10 border border-yellow-500/20' :
              'bg-cyan-500/10 border border-cyan-500/20'
            }`}>
              <span>{insight.icon}</span>
              <p className="text-xs text-slate-300">{insight.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

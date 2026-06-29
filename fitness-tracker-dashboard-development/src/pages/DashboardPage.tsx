import React, { useState, useCallback, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFitness } from '../context/FitnessContext';
import { LiveStats } from '../components/LiveStats';
import { WorkoutPlayer } from '../components/WorkoutPlayer';
import { WorkoutHistory } from '../components/WorkoutHistory';
import { WaterTracker } from '../components/WaterTracker';
import { AutoSleepTracker } from '../components/AutoSleepTracker';
import { BMICalculator } from '../components/BMICalculator';
import { Achievements } from '../components/Achievements';
import { StreakTracker } from '../components/StreakTracker';
import { WeeklyReport } from '../components/WeeklyReport';
import { ProfileEditor } from '../components/ProfileEditor';
import { MenstrualCycleTracker } from '../components/MenstrualCycleTracker';
import { WeatherWidget } from '../components/WeatherWidget';
import { fetchWeather } from '../utils/WeatherService';

type Panel = 'none' | 'steps' | 'workout' | 'calories' | 'heart' | 'water' | 'sleep' | 'bmi' | 'achievements' | 'report' | 'profile' | 'cycle';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const fitness = useFitness();
  const { currentSteps, todayCalories, currentDistance, currentHeartRate, heartRateZone, isStepTracking, isWorkoutActive } = fitness;
  const [activePanel, setActivePanel] = useState<Panel>('none');
  const [weatherGreeting, setWeatherGreeting] = useState('');
  const [weatherEmoji, setWeatherEmoji] = useState('☀️');

  const isNewUser = currentSteps === 0 && todayCalories === 0;
  const isFemale = user?.profile?.gender === 'female';

  // Load weather greeting
  useEffect(() => {
    const loadGreeting = async () => {
      const data = await fetchWeather();
      if (data) {
        setWeatherGreeting(data.greeting);
        setWeatherEmoji(data.emoji);
      }
    };
    loadGreeting();
  }, []);

  const closePanel = useCallback(() => setActivePanel('none'), []);

  const features = [
    { id: 'steps' as Panel, icon: '👟', label: 'Steps', value: currentSteps.toLocaleString(), color: 'from-cyan-500 to-blue-600', glow: 'shadow-cyan-500/30' },
    { id: 'workout' as Panel, icon: '🏋️', label: 'Workout', value: isWorkoutActive ? 'Active' : 'Start', color: 'from-purple-500 to-indigo-600', glow: 'shadow-purple-500/30' },
    { id: 'calories' as Panel, icon: '🔥', label: 'Calories', value: `${todayCalories}`, color: 'from-orange-500 to-red-600', glow: 'shadow-orange-500/30' },
    { id: 'heart' as Panel, icon: '❤️', label: 'Heart Rate', value: `${currentHeartRate}`, color: 'from-red-500 to-pink-600', glow: 'shadow-red-500/30' },
    { id: 'water' as Panel, icon: '💧', label: 'Water', value: 'Track', color: 'from-blue-500 to-cyan-600', glow: 'shadow-blue-500/30' },
    { id: 'sleep' as Panel, icon: '🌙', label: 'Sleep', value: 'Auto', color: 'from-indigo-500 to-purple-600', glow: 'shadow-indigo-500/30' },
    { id: 'bmi' as Panel, icon: '⚖️', label: 'BMI', value: 'Calculate', color: 'from-emerald-500 to-teal-600', glow: 'shadow-emerald-500/30' },
    { id: 'achievements' as Panel, icon: '🏆', label: 'Badges', value: 'View', color: 'from-yellow-500 to-orange-600', glow: 'shadow-yellow-500/30' },
    ...(isFemale ? [{ id: 'cycle' as Panel, icon: '🌸', label: 'Cycle', value: 'Track', color: 'from-pink-500 to-rose-600', glow: 'shadow-pink-500/30' }] : []),
  ];

  const renderPanel = () => {
    if (activePanel === 'none') return null;

    const panelContent: Record<Panel, React.ReactNode> = {
      none: null,
      steps: <LiveStats />,
      workout: (
        <div className="space-y-4">
          <WorkoutPlayer />
          <WorkoutHistory />
        </div>
      ),
      calories: (
        <div className="space-y-4">
          <div className="dark-card rounded-2xl p-5">
            <h3 className="text-lg font-bold text-white mb-4">Calories Burned</h3>
            <div className="text-center mb-6">
              <p className="text-5xl font-bold gradient-text">{todayCalories}</p>
              <p className="text-slate-400 text-sm">kcal today</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'BMR', value: Math.round(todayCalories * 0.6), color: 'bg-yellow-500/10 text-yellow-400' },
                { label: 'Active', value: Math.round(todayCalories * 0.25), color: 'bg-orange-500/10 text-orange-400' },
                { label: 'Exercise', value: Math.round(todayCalories * 0.15), color: 'bg-red-500/10 text-red-400' },
              ].map((s) => (
                <div key={s.label} className={`${s.color} rounded-xl p-3 text-center`}>
                  <p className="text-xl font-bold">{s.value}</p>
                  <p className="text-[10px]">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <WeeklyReport />
        </div>
      ),
      heart: (
        <div className="space-y-4">
          <div className="dark-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Heart Rate</h3>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                <span className="text-sm font-bold text-red-400">Live</span>
              </div>
            </div>
            <div className="text-center mb-6">
              <p className="text-6xl font-bold text-red-400">{currentHeartRate}</p>
              <p className="text-slate-400">bpm · Zone {heartRateZone}</p>
            </div>
            <div className="flex h-4 rounded-full overflow-hidden gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((z) => (
                <div key={z} className={`flex-1 rounded-full transition-all ${heartRateZone >= z ? 'opacity-100' : 'opacity-20'}`}
                  style={{ background: ['#3b82f6', '#22c55e', '#eab308', '#f97316', '#ef4444'][z - 1] }} />
              ))}
            </div>
            <div className="grid grid-cols-5 gap-1 text-center text-[9px] text-slate-500">
              <span>Rest</span><span>Fat Burn</span><span>Cardio</span><span>Hard</span><span>Peak</span>
            </div>
          </div>
        </div>
      ),
      water: <WaterTracker />,
      sleep: <AutoSleepTracker />,
      bmi: <BMICalculator />,
      achievements: <Achievements />,
      report: <WeeklyReport />,
      profile: <ProfileEditor />,
      cycle: <MenstrualCycleTracker />,
    };

    return (
      <div className="fixed inset-0 z-50 bg-[#0a1628] overflow-y-auto">
        <div className="sticky top-0 bg-[#111d35]/95 backdrop-blur-xl border-b border-[#1e3a5f] z-10">
          <div className="flex items-center justify-between px-4 h-14 max-w-lg mx-auto">
            <button onClick={closePanel} className="flex items-center gap-2 text-cyan-400 font-medium text-sm">
              <span>←</span> Back
            </button>
            <span className="text-white font-bold">
              {features.find(f => f.id === activePanel)?.label || 'Profile'}
            </span>
            <div className="w-16" />
          </div>
        </div>
        <div className="px-4 py-4 max-w-lg mx-auto animate-fade-in">
          {panelContent[activePanel]}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a1628] pb-6">
      {/* Header */}
      <header className="bg-[#111d35]/80 backdrop-blur-xl border-b border-[#1e3a5f] sticky top-0 z-40">
        <div className="px-4 max-w-lg mx-auto">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-sm">💓</span>
              </div>
              <span className="text-base font-bold gradient-text">PulseCore</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{user?.name?.split(' ')[0]}</span>
              <button onClick={() => setActivePanel('profile')} className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                {user?.avatar}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        {/* Weather-Based Welcome */}
        <div className="bg-gradient-to-r from-cyan-600 to-purple-600 rounded-2xl p-5 mb-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-cyan-100 text-sm">
                  {weatherGreeting || `Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}!`}
                </p>
                <h2 className="text-2xl font-bold text-white">{user?.name?.split(' ')[0]}!</h2>
              </div>
              <span className="text-4xl">{weatherEmoji}</span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="flex items-center gap-1.5 bg-white/15 rounded-full px-3 py-1 text-xs font-medium text-white">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                {isStepTracking ? 'Tracking active' : 'Ready'}
              </span>
              {isWorkoutActive && (
                <span className="flex items-center gap-1.5 bg-red-500/30 rounded-full px-3 py-1 text-xs font-medium text-red-200">
                  <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                  Workout
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Weather Widget */}
        <div className="mb-4">
          <WeatherWidget />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Steps', value: currentSteps.toLocaleString(), icon: '👟', color: 'text-cyan-400' },
            { label: 'Cal', value: todayCalories.toString(), icon: '🔥', color: 'text-orange-400' },
            { label: 'BPM', value: currentHeartRate.toString(), icon: '❤️', color: 'text-red-400' },
            { label: 'KM', value: currentDistance.toFixed(1), icon: '📏', color: 'text-emerald-400' },
          ].map((stat) => (
            <div key={stat.label} className="dark-card rounded-xl p-3 text-center">
              <span className="text-lg">{stat.icon}</span>
              <p className={`text-lg font-bold ${stat.color} mt-1`}>{stat.value}</p>
              <p className="text-[9px] text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Feature Grid */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-400 mb-3">TRACK & MANAGE</h3>
          <div className="grid grid-cols-4 gap-3">
            {features.map((feature) => (
              <button
                key={feature.id}
                onClick={() => setActivePanel(feature.id)}
                className={`bg-gradient-to-br ${feature.color} rounded-2xl p-4 text-white text-center shadow-lg ${feature.glow} hover:scale-105 active:scale-95 transition-all`}
              >
                <span className="text-2xl block mb-2">{feature.icon}</span>
                <span className="text-[10px] font-semibold block">{feature.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-400 mb-3">QUICK ACTIONS</h3>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setActivePanel('workout')}
              className="dark-card rounded-2xl p-4 text-left hover:border-cyan-500/30 transition-all">
              <span className="text-2xl block mb-2">🏃</span>
              <p className="text-sm font-bold text-white">Start Workout</p>
              <p className="text-[10px] text-slate-500">Track your activity</p>
            </button>
            <button onClick={() => setActivePanel('report')}
              className="dark-card rounded-2xl p-4 text-left hover:border-purple-500/30 transition-all">
              <span className="text-2xl block mb-2">📊</span>
              <p className="text-sm font-bold text-white">Daily Report</p>
              <p className="text-[10px] text-slate-500">View performance</p>
            </button>
          </div>
        </div>

        {/* Streak */}
        <StreakTracker />

        {/* Profile Summary */}
        <button onClick={() => setActivePanel('profile')} className="mt-6 w-full">
          <div className="dark-card rounded-2xl p-4 flex items-center gap-4 hover:border-cyan-500/30 transition-all">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white text-lg font-bold">
              {user?.avatar}
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-bold text-white">{user?.name}</p>
              <p className="text-xs text-slate-500">
                {user?.profile?.age ? `${user.profile.age} years` : 'Tap to set up profile'}
                {user?.profile?.height ? ` · ${user.profile.height}cm` : ''}
                {user?.profile?.weight ? ` · ${user.profile.weight}kg` : ''}
              </p>
            </div>
            <span className="text-slate-500">→</span>
          </div>
        </button>

        {/* Cycle Tracking */}
        {isFemale && (
          <button onClick={() => setActivePanel('cycle')} className="mt-4 w-full">
            <MenstrualCycleTracker />
          </button>
        )}

        {/* New User Welcome */}
        {isNewUser && (
          <div className="mt-6 dark-card rounded-2xl p-5 text-center">
            <span className="text-4xl block mb-3">🎯</span>
            <h3 className="text-lg font-bold text-white mb-2">Start Your Journey!</h3>
            <p className="text-sm text-slate-400 mb-4">Tap any icon above to begin tracking</p>
            <button onClick={() => setActivePanel('steps')}
              className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold text-sm">
              Start Tracking
            </button>
          </div>
        )}
      </main>

      {/* Panel Overlay */}
      {renderPanel()}
    </div>
  );
};

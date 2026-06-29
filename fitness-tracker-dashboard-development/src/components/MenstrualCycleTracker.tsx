import React, { useState, useEffect } from 'react';

interface CycleData {
  lastPeriodDate: string;
  cycleLength: number;
  periodLength: number;
  history: { date: string; symptoms: string[] }[];
}

const SYMPTOMS = [
  { id: 'cramps', label: 'Cramps', emoji: '😣' },
  { id: 'headache', label: 'Headache', emoji: '🤕' },
  { id: 'bloating', label: 'Bloating', emoji: '🫃' },
  { id: 'fatigue', label: 'Fatigue', emoji: '😴' },
  { id: 'mood', label: 'Mood Changes', emoji: '😔' },
  { id: 'acne', label: 'Acne', emoji: '😖' },
  { id: 'cravings', label: 'Cravings', emoji: '🍫' },
  { id: 'tender', label: 'Tenderness', emoji: '💗' },
  { id: 'backpain', label: 'Back Pain', emoji: '🔙' },
  { id: 'nausea', label: 'Nausea', emoji: '🤢' },
];

export const MenstrualCycleTracker: React.FC = () => {
  const [cycleData, setCycleData] = useState<CycleData>(() => {
    const saved = localStorage.getItem('pulsecore_cycle');
    return saved ? JSON.parse(saved) : {
      lastPeriodDate: '',
      cycleLength: 28,
      periodLength: 5,
      history: [],
    };
  });

  const [showSetup, setShowSetup] = useState(!cycleData.lastPeriodDate);
  const [showLog, setShowLog] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [periodDate, setPeriodDate] = useState(cycleData.lastPeriodDate || new Date().toISOString().split('T')[0]);
  const [cycleLength, setCycleLength] = useState(cycleData.cycleLength.toString());
  const [periodLength, setPeriodLength] = useState(cycleData.periodLength.toString());

  useEffect(() => {
    localStorage.setItem('pulsecore_cycle', JSON.stringify(cycleData));
  }, [cycleData]);

  // Calculate cycle predictions
  const calculatePredictions = () => {
    if (!cycleData.lastPeriodDate) return null;

    const lastPeriod = new Date(cycleData.lastPeriodDate);
    const today = new Date();
    const daysSinceLastPeriod = Math.floor((today.getTime() - lastPeriod.getTime()) / (1000 * 60 * 60 * 24));
    
    // Next period
    const nextPeriodDate = new Date(lastPeriod);
    nextPeriodDate.setDate(nextPeriodDate.getDate() + cycleData.cycleLength);
    
    // Ovulation (typically 14 days before next period)
    const ovulationDate = new Date(nextPeriodDate);
    ovulationDate.setDate(ovulationDate.getDate() - 14);
    
    // Fertile window (5 days before ovulation + ovulation day)
    const fertileStart = new Date(ovulationDate);
    fertileStart.setDate(fertileStart.getDate() - 5);
    
    // Days until next period
    const daysUntilPeriod = Math.floor((nextPeriodDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    // Current cycle day
    const cycleDay = (daysSinceLastPeriod % cycleData.cycleLength) + 1;
    
    // Current phase
    let phase = '';
    let phaseEmoji = '';
    let phaseColor = '';
    
    if (cycleDay <= cycleData.periodLength) {
      phase = 'Menstrual';
      phaseEmoji = '🩸';
      phaseColor = 'text-red-400';
    } else if (cycleDay <= 13) {
      phase = 'Follicular';
      phaseEmoji = '🌱';
      phaseColor = 'text-green-400';
    } else if (cycleDay <= 16) {
      phase = 'Ovulation';
      phaseEmoji = '🥚';
      phaseColor = 'text-yellow-400';
    } else {
      phase = 'Luteal';
      phaseEmoji = '🌙';
      phaseColor = 'text-purple-400';
    }

    return {
      nextPeriodDate: nextPeriodDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      ovulationDate: ovulationDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fertileStart: fertileStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      daysUntilPeriod: Math.max(0, daysUntilPeriod),
      cycleDay,
      phase,
      phaseEmoji,
      phaseColor,
      daysSinceLastPeriod,
    };
  };

  const predictions = calculatePredictions();

  const handleSaveSetup = () => {
    setCycleData({
      lastPeriodDate: periodDate,
      cycleLength: parseInt(cycleLength) || 28,
      periodLength: parseInt(periodLength) || 5,
      history: [],
    });
    setShowSetup(false);
  };

  const handleLogSymptoms = () => {
    const today = new Date().toISOString().split('T')[0];
    const existingIndex = cycleData.history.findIndex(h => h.date === today);
    
    let newHistory;
    if (existingIndex !== -1) {
      newHistory = [...cycleData.history];
      newHistory[existingIndex] = { date: today, symptoms: selectedSymptoms };
    } else {
      newHistory = [...cycleData.history, { date: today, symptoms: selectedSymptoms }];
    }

    setCycleData({ ...cycleData, history: newHistory });
    setShowLog(false);
    setSelectedSymptoms([]);
  };

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  // Setup screen
  if (showSetup) {
    return (
      <div className="bg-gradient-to-br from-pink-600 to-purple-700 rounded-2xl p-5 text-white">
        <div className="text-center mb-6">
          <span className="text-4xl block mb-3">🌸</span>
          <h3 className="text-xl font-bold">Cycle Tracking Setup</h3>
          <p className="text-pink-200 text-sm">Help us personalize your experience</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-pink-200 mb-1 block">First Day of Last Period</label>
            <input
              type="date"
              value={periodDate}
              onChange={(e) => setPeriodDate(e.target.value)}
              className="w-full bg-white/15 border border-white/20 rounded-xl px-4 py-3 text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-pink-200 mb-1 block">Cycle Length (days)</label>
              <input
                type="number"
                value={cycleLength}
                onChange={(e) => setCycleLength(e.target.value)}
                min={21}
                max={45}
                className="w-full bg-white/15 border border-white/20 rounded-xl px-3 py-3 text-white text-sm text-center"
              />
            </div>
            <div>
              <label className="text-xs text-pink-200 mb-1 block">Period Length (days)</label>
              <input
                type="number"
                value={periodLength}
                onChange={(e) => setPeriodLength(e.target.value)}
                min={2}
                max={10}
                className="w-full bg-white/15 border border-white/20 rounded-xl px-3 py-3 text-white text-sm text-center"
              />
            </div>
          </div>

          <button
            onClick={handleSaveSetup}
            className="w-full bg-white text-pink-600 py-3.5 rounded-xl font-bold text-sm hover:bg-pink-50 transition-colors"
          >
            Start Tracking
          </button>
        </div>
      </div>
    );
  }

  // Log symptoms screen
  if (showLog) {
    return (
      <div className="bg-gradient-to-br from-pink-600 to-purple-700 rounded-2xl p-5 text-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">Log Symptoms</h3>
          <button onClick={() => setShowLog(false)} className="text-xs bg-white/20 px-3 py-1 rounded-full">
            Cancel
          </button>
        </div>
        <p className="text-pink-200 text-xs mb-4">Select any symptoms you're experiencing today</p>
        
        <div className="grid grid-cols-2 gap-2 mb-4">
          {SYMPTOMS.map((symptom) => (
            <button
              key={symptom.id}
              onClick={() => toggleSymptom(symptom.id)}
              className={`flex items-center gap-2 p-3 rounded-xl text-left transition-all ${
                selectedSymptoms.includes(symptom.id)
                  ? 'bg-white/30 border-2 border-white'
                  : 'bg-white/10 border border-transparent'
              }`}
            >
              <span>{symptom.emoji}</span>
              <span className="text-xs">{symptom.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={handleLogSymptoms}
          className="w-full bg-white text-pink-600 py-3 rounded-xl font-bold text-sm"
        >
          Save Symptoms
        </button>
      </div>
    );
  }

  // Main view
  return (
    <div className="bg-gradient-to-br from-pink-600 to-purple-700 rounded-2xl p-5 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-xl" />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-lg">Cycle Tracking</h3>
            <p className="text-pink-200 text-xs">Your monthly companion</p>
          </div>
          <span className="text-3xl">🌸</span>
        </div>

        {predictions ? (
          <>
            {/* Current Phase */}
            <div className="bg-white/10 rounded-2xl p-4 mb-4 text-center">
              <span className="text-3xl block mb-2">{predictions.phaseEmoji}</span>
              <p className={`text-lg font-bold ${predictions.phaseColor}`}>{predictions.phase} Phase</p>
              <p className="text-pink-200 text-xs">Day {predictions.cycleDay} of cycle</p>
            </div>

            {/* Predictions */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-white/10 rounded-xl p-3 text-center">
                <span className="text-lg block mb-1">🩸</span>
                <p className="text-sm font-bold">{predictions.daysUntilPeriod} days</p>
                <p className="text-[10px] text-pink-200">Until period</p>
              </div>
              <div className="bg-white/10 rounded-xl p-3 text-center">
                <span className="text-lg block mb-1">🥚</span>
                <p className="text-sm font-bold">{predictions.ovulationDate}</p>
                <p className="text-[10px] text-pink-200">Ovulation</p>
              </div>
              <div className="bg-white/10 rounded-xl p-3 text-center">
                <span className="text-lg block mb-1">📅</span>
                <p className="text-sm font-bold">{predictions.nextPeriodDate}</p>
                <p className="text-[10px] text-pink-200">Next period</p>
              </div>
              <div className="bg-white/10 rounded-xl p-3 text-center">
                <span className="text-lg block mb-1">💚</span>
                <p className="text-sm font-bold">{predictions.fertileStart}</p>
                <p className="text-[10px] text-pink-200">Fertile window</p>
              </div>
            </div>

            {/* Cycle Progress */}
            <div className="bg-white/10 rounded-xl p-3 mb-4">
              <div className="flex justify-between text-xs text-pink-200 mb-2">
                <span>Day 1</span>
                <span>Day {cycleData.cycleLength}</span>
              </div>
              <div className="h-3 bg-white/20 rounded-full overflow-hidden relative">
                {/* Period section */}
                <div className="absolute left-0 top-0 h-full bg-red-400/50 rounded-l-full"
                  style={{ width: `${(cycleData.periodLength / cycleData.cycleLength) * 100}%` }} />
                {/* Current position */}
                <div
                  className="absolute top-0 h-full w-3 bg-white rounded-full shadow-lg transition-all"
                  style={{ left: `${((predictions.cycleDay - 1) / cycleData.cycleLength) * 100}%` }}
                />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowLog(true)}
                className="bg-white/15 hover:bg-white/25 py-3 rounded-xl font-semibold text-sm transition-colors"
              >
                Log Symptoms
              </button>
              <button
                onClick={() => setShowSetup(true)}
                className="bg-white/15 hover:bg-white/25 py-3 rounded-xl font-semibold text-sm transition-colors"
              >
                Settings
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-4">
            <button
              onClick={() => setShowSetup(true)}
              className="bg-white text-pink-600 px-6 py-3 rounded-xl font-bold text-sm"
            >
              Start Tracking
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

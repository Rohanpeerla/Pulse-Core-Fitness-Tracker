import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const STEPS = [
  { id: 'gender', title: 'What\'s your gender?', subtitle: 'This helps us personalize your experience' },
  { id: 'age', title: 'How old are you?', subtitle: 'Age helps calculate accurate fitness metrics' },
  { id: 'height', title: 'What\'s your height?', subtitle: 'Height is used for BMI and calorie calculations' },
  { id: 'weight', title: 'What\'s your weight?', subtitle: 'Weight helps track your fitness progress' },
  { id: 'complete', title: 'You\'re all set!', subtitle: 'Let\'s start your fitness journey' },
];

export const OnboardingPage: React.FC = () => {
  const { user, completeOnboarding } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [gender, setGender] = useState<'male' | 'female' | 'other' | null>(null);
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  const step = STEPS[currentStep];

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    completeOnboarding({
      gender: gender || 'other',
      age: age ? parseInt(age) : 25,
      height: height ? parseInt(height) : 170,
      weight: weight ? parseInt(weight) : 70,
    });
  };

  const canProceed = () => {
    switch (step.id) {
      case 'gender': return gender !== null;
      case 'age': return age !== '' && parseInt(age) >= 10 && parseInt(age) <= 120;
      case 'height': return height !== '' && parseInt(height) >= 100 && parseInt(height) <= 250;
      case 'weight': return weight !== '' && parseInt(weight) >= 30 && parseInt(weight) <= 300;
      default: return true;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1628] flex flex-col relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute inset-0" style={{ 
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(0,212,255,0.03) 1px, transparent 0)', 
          backgroundSize: '40px 40px' 
        }} />
      </div>

      <div className="relative flex-1 flex flex-col px-6 py-8">
        {/* Progress Bar */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((_, i) => (
            <div key={i} className="flex-1">
              <div className={`h-1.5 rounded-full transition-all duration-500 ${
                i <= currentStep ? 'bg-gradient-to-r from-cyan-500 to-purple-600' : 'bg-[#1e3a5f]'
              }`} />
            </div>
          ))}
        </div>

        {/* Welcome */}
        <div className="mb-6">
          <p className="text-cyan-400 text-sm">Welcome, {user?.name?.split(' ')[0]}! 👋</p>
        </div>

        {/* Step Content */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-full max-w-sm">
            {/* Step Icon */}
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-cyan-500/20 to-purple-600/20 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-cyan-500/20">
                {step.id === 'gender' && <span className="text-4xl">👤</span>}
                {step.id === 'age' && <span className="text-4xl">🎂</span>}
                {step.id === 'height' && <span className="text-4xl">📏</span>}
                {step.id === 'weight' && <span className="text-4xl">⚖️</span>}
                {step.id === 'complete' && <span className="text-4xl">🎉</span>}
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">{step.title}</h2>
              <p className="text-slate-400 text-sm">{step.subtitle}</p>
            </div>

            {/* Gender Selection */}
            {step.id === 'gender' && (
              <div className="space-y-3">
                {[
                  { value: 'male' as const, label: 'Male', icon: '👨', desc: 'Male fitness metrics' },
                  { value: 'female' as const, label: 'Female', icon: '👩', desc: 'Includes cycle tracking' },
                  { value: 'other' as const, label: 'Other', icon: '👤', desc: 'Standard metrics' },
                ].map((g) => (
                  <button
                    key={g.value}
                    onClick={() => setGender(g.value)}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
                      gender === g.value
                        ? 'bg-gradient-to-r from-cyan-500/20 to-purple-600/20 border-2 border-cyan-500'
                        : 'bg-[#162241] border border-[#1e3a5f] hover:border-[#2a4a7a]'
                    }`}
                  >
                    <span className="text-3xl">{g.icon}</span>
                    <div className="text-left">
                      <p className="text-white font-semibold">{g.label}</p>
                      <p className="text-xs text-slate-400">{g.desc}</p>
                    </div>
                    {gender === g.value && (
                      <span className="ml-auto text-cyan-400">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Age Input */}
            {step.id === 'age' && (
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="25"
                    min={10}
                    max={120}
                    autoFocus
                    className="w-full bg-[#162241] border border-[#1e3a5f] rounded-2xl px-6 py-5 text-white text-3xl font-bold text-center focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 placeholder:text-slate-600"
                  />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 text-lg">years</span>
                </div>
                <div className="flex justify-center gap-2">
                  {[20, 25, 30, 35, 40].map((a) => (
                    <button
                      key={a}
                      onClick={() => setAge(a.toString())}
                      className={`px-4 py-2 rounded-xl text-sm transition-all ${
                        age === a.toString()
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500'
                          : 'bg-[#162241] text-slate-400 border border-[#1e3a5f]'
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Height Input */}
            {step.id === 'height' && (
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="170"
                    min={100}
                    max={250}
                    autoFocus
                    className="w-full bg-[#162241] border border-[#1e3a5f] rounded-2xl px-6 py-5 text-white text-3xl font-bold text-center focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 placeholder:text-slate-600"
                  />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 text-lg">cm</span>
                </div>
                <div className="flex justify-center gap-2">
                  {[160, 165, 170, 175, 180].map((h) => (
                    <button
                      key={h}
                      onClick={() => setHeight(h.toString())}
                      className={`px-4 py-2 rounded-xl text-sm transition-all ${
                        height === h.toString()
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500'
                          : 'bg-[#162241] text-slate-400 border border-[#1e3a5f]'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Weight Input */}
            {step.id === 'weight' && (
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="70"
                    min={30}
                    max={300}
                    autoFocus
                    className="w-full bg-[#162241] border border-[#1e3a5f] rounded-2xl px-6 py-5 text-white text-3xl font-bold text-center focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 placeholder:text-slate-600"
                  />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 text-lg">kg</span>
                </div>
                <div className="flex justify-center gap-2">
                  {[55, 60, 65, 70, 75, 80].map((w) => (
                    <button
                      key={w}
                      onClick={() => setWeight(w.toString())}
                      className={`px-4 py-2 rounded-xl text-sm transition-all ${
                        weight === w.toString()
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500'
                          : 'bg-[#162241] text-slate-400 border border-[#1e3a5f]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Complete */}
            {step.id === 'complete' && (
              <div className="text-center space-y-4">
                <div className="bg-[#162241] rounded-2xl p-4 border border-[#1e3a5f]">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="text-left">
                      <p className="text-slate-500">Gender</p>
                      <p className="text-white font-semibold capitalize">
                        {gender === 'male' ? '👨 Male' : gender === 'female' ? '👩 Female' : '👤 Other'}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="text-slate-500">Age</p>
                      <p className="text-white font-semibold">{age} years</p>
                    </div>
                    <div className="text-left">
                      <p className="text-slate-500">Height</p>
                      <p className="text-white font-semibold">{height} cm</p>
                    </div>
                    <div className="text-left">
                      <p className="text-slate-500">Weight</p>
                      <p className="text-white font-semibold">{weight} kg</p>
                    </div>
                  </div>
                </div>
                <p className="text-slate-400 text-sm">
                  {gender === 'female' ? '🌸 Cycle tracking is available for you!' : '💪 Let\'s crush your fitness goals!'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex gap-3 mt-8">
          {currentStep > 0 && (
            <button
              onClick={handleBack}
              className="flex-1 bg-[#162241] border border-[#1e3a5f] text-slate-300 py-4 rounded-2xl font-semibold text-sm hover:bg-[#1a2a4e] transition-all"
            >
              Back
            </button>
          )}
          {step.id === 'complete' ? (
            <button
              onClick={handleComplete}
              className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-600 text-white py-4 rounded-2xl font-bold text-sm shadow-lg shadow-cyan-500/25 animate-gradient"
            >
              Start Tracking 🚀
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-600 text-white py-4 rounded-2xl font-bold text-sm shadow-lg shadow-cyan-500/25 disabled:opacity-50 disabled:cursor-not-allowed animate-gradient"
            >
              Continue
            </button>
          )}
        </div>

        {/* Skip option */}
        {step.id !== 'complete' && (
          <button
            onClick={() => {
              setGender('other');
              setAge('25');
              setHeight('170');
              setWeight('70');
              setCurrentStep(STEPS.length - 1);
            }}
            className="mt-4 text-center text-sm text-slate-500 hover:text-slate-400"
          >
            Skip for now
          </button>
        )}
      </div>
    </div>
  );
};

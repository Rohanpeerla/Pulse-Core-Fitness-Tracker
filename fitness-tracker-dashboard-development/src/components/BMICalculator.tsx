import React, { useState, useEffect } from 'react';

export const BMICalculator: React.FC = () => {
  const [height, setHeight] = useState<number>(() => {
    const saved = localStorage.getItem('fittracker_bmi');
    return saved ? JSON.parse(saved).height || 170 : 170;
  });
  const [weight, setWeight] = useState<number>(() => {
    const saved = localStorage.getItem('fittracker_bmi');
    return saved ? JSON.parse(saved).weight || 70 : 70;
  });

  const bmi = weight / ((height / 100) * (height / 100));
  const bmiRounded = Math.round(bmi * 10) / 10;

  useEffect(() => {
    localStorage.setItem('fittracker_bmi', JSON.stringify({ height, weight }));
  }, [height, weight]);

  const getCategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-400', bg: 'bg-blue-500/10' };
    if (bmi < 25) return { label: 'Normal', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-yellow-400', bg: 'bg-yellow-500/10' };
    return { label: 'Obese', color: 'text-red-400', bg: 'bg-red-500/10' };
  };

  const category = getCategory(bmi);
  const gaugePosition = Math.min(Math.max(((bmi - 15) / 25) * 100, 0), 100);
  const idealMin = Math.round(18.5 * (height / 100) * (height / 100));
  const idealMax = Math.round(24.9 * (height / 100) * (height / 100));

  return (
    <div className="dark-card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-lg text-white">BMI Calculator</h3>
          <p className="text-slate-400 text-xs">Body Mass Index</p>
        </div>
        <span className="text-3xl">⚖️</span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-5">
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Height (cm)</label>
          <input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} min={100} max={250}
            className="w-full bg-[#111d35] border border-[#1e3a5f] rounded-xl px-3 py-3 text-center text-lg font-bold text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30" />
        </div>
        <div>
          <label className="text-xs text-slate-400 mb-1 block">Weight (kg)</label>
          <input type="number" value={weight} onChange={(e) => setWeight(Number(e.target.value))} min={30} max={300}
            className="w-full bg-[#111d35] border border-[#1e3a5f] rounded-xl px-3 py-3 text-center text-lg font-bold text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30" />
        </div>
      </div>

      <div className="bg-[#111d35] rounded-2xl p-5 mb-4">
        <div className="text-center mb-3">
          <p className="text-sm text-slate-400 mb-1">Your BMI</p>
          <p className={`text-5xl font-bold ${category.color}`}>{bmiRounded}</p>
          <p className={`text-sm font-semibold ${category.color} mt-1`}>{category.label}</p>
        </div>
        <div className="relative h-3 rounded-full overflow-hidden mb-2">
          <div className="absolute inset-0 flex">
            <div className="flex-1 bg-blue-500" />
            <div className="flex-1 bg-emerald-500" />
            <div className="flex-1 bg-yellow-500" />
            <div className="flex-1 bg-red-500" />
          </div>
          <div className="absolute top-0 w-3 h-full bg-white border-2 border-gray-800 rounded-full transform -translate-x-1/2 transition-all duration-500"
            style={{ left: `${gaugePosition}%` }} />
        </div>
        <div className="flex justify-between text-[9px] text-slate-500">
          <span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span>
        </div>
      </div>

      <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4">
        <p className="text-xs text-cyan-400 font-semibold mb-2">Ideal Weight Range</p>
        <p className="text-lg font-bold text-cyan-300">{idealMin} - {idealMax} kg</p>
        <p className="text-[10px] text-cyan-500 mt-1">Based on your height</p>
      </div>
    </div>
  );
};

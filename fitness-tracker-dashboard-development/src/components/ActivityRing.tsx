import React from 'react';

interface ActivityRingProps {
  progress: number;
  color: string;
  size?: number;
  strokeWidth?: number;
  label: string;
  value: string;
}

export const ActivityRing: React.FC<ActivityRingProps> = ({
  progress,
  color,
  size = 80,
  strokeWidth = 8,
  label,
  value,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(progress, 100) / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#f3f4f6"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-gray-900">{Math.round(progress)}%</span>
        </div>
      </div>
      <p className="text-xs font-medium text-gray-600 mt-2">{label}</p>
      <p className="text-[10px] text-gray-400">{value}</p>
    </div>
  );
};

'use client';

interface ProgressBarProps {
  progress: number;
  label?: string;
  showPercentage?: boolean;
  height?: string;
  color?: 'blue' | 'green' | 'yellow' | 'red';
}

export default function ProgressBar({
  progress,
  label,
  showPercentage = true,
  height = 'h-2',
  color = 'blue'
}: ProgressBarProps) {
  const colorClasses = {
    blue: 'from-blue-500 to-indigo-600',
    green: 'from-green-500 to-emerald-600',
    yellow: 'from-yellow-500 to-orange-600',
    red: 'from-red-500 to-pink-600',
  };

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-sm mb-2">
          {label && <span className="text-gray-600 font-medium">{label}</span>}
          {showPercentage && (
            <span className="font-semibold text-blue-600">{Math.round(progress)}%</span>
          )}
        </div>
      )}
      <div className={`w-full bg-gray-200 rounded-full ${height} overflow-hidden`}>
        <div
          className={`h-full bg-gradient-to-r ${colorClasses[color]} transition-all duration-500 ease-out`}
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </div>
  );
}

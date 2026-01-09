import React from 'react';

interface VibeMeterProps {
  label: string;
  value: number; // 1-10
  leftLabel: string;
  rightLabel: string;
}

const VibeMeter: React.FC<VibeMeterProps> = ({ label, value, leftLabel, rightLabel }) => {
  const percentage = (value / 10) * 100;
  
  return (
    <div className="group w-full mb-5 last:mb-0">
      <div className="flex justify-between items-baseline mb-2">
        <span className="text-xs font-bold text-swiss-text uppercase tracking-wide">{label}</span>
        <span className="text-xs font-mono font-medium text-swiss-muted">0{value}</span>
      </div>
      
      {/* Track - Darker gray */}
      <div className="h-1.5 w-full bg-zinc-800 relative overflow-hidden">
        {/* Fill - White for high contrast in dark mode */}
        <div 
          className="h-full bg-swiss-text transition-all duration-700 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {(leftLabel || rightLabel) && (
        <div className="flex justify-between mt-1.5">
          <span className="text-[10px] text-swiss-muted font-medium uppercase tracking-wider">{leftLabel}</span>
          <span className="text-[10px] text-swiss-muted font-medium uppercase tracking-wider">{rightLabel}</span>
        </div>
      )}
    </div>
  );
};

export default VibeMeter;
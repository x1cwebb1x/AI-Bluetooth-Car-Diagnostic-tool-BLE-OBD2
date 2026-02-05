
import React, { useEffect, useState } from 'react';

interface GaugeProps {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  color?: string;
}

const Gauge: React.FC<GaugeProps> = ({ label, value, unit, min, max, color = 'text-blue-500' }) => {
  const [history, setHistory] = useState<number[]>(new Array(20).fill(0));
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  useEffect(() => {
    setHistory(prev => [...prev.slice(1), value]);
  }, [value]);
  
  // Generate SVG path for sparkline
  const sparklinePath = history.map((val, i) => {
    const x = (i / (history.length - 1)) * 100;
    const y = 100 - Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100));
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  return (
    <div className="bg-[#161618] border border-white/5 p-4 rounded-xl flex flex-col justify-between h-36 hover:border-white/10 transition-all group overflow-hidden relative">
      <div className="flex justify-between items-start z-10">
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{label}</span>
        <div className="h-1.5 w-1.5 rounded-full bg-blue-500/50"></div>
      </div>
      
      <div className="flex items-baseline gap-1 mt-1 z-10">
        <span className={`text-2xl font-black mono tracking-tighter ${color}`}>
          {typeof value === 'number' ? value.toFixed(value > 100 ? 0 : 1) : value}
        </span>
        <span className="text-[10px] font-bold text-gray-600 uppercase">{unit}</span>
      </div>

      {/* Sparkline Overlay */}
      <div className="absolute inset-x-0 bottom-0 h-12 opacity-30 pointer-events-none">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <path 
            d={sparklinePath} 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="3" 
            className={`${color} transition-all duration-500`}
          />
        </svg>
      </div>

      <div className="mt-3 w-full bg-white/5 h-1 rounded-full overflow-hidden relative z-10">
        <div 
          className="h-full bg-current transition-all duration-300 opacity-80" 
          style={{ width: `${percentage}%`, color: 'inherit' }}
        />
      </div>
    </div>
  );
};

export default Gauge;

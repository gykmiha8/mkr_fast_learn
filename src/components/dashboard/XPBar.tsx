import React from 'react';

interface XPBarProps {
  exp: number;
}

const XPBar: React.FC<XPBarProps> = ({ exp }) => {
  const level = Math.floor(Math.sqrt(exp / 100)) || 1;
  const nextLevelExp = Math.pow(level + 1, 2) * 100;
  const currentLevelExp = Math.pow(level, 2) * 100;
  const progress = ((exp - currentLevelExp) / (nextLevelExp - currentLevelExp)) * 100;

  return (
    <div className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-end mb-2">
        <div className="flex flex-col">
          <span className="text-gray-500 text-xs font-bold uppercase tracking-wider">Current Level</span>
          <span className="text-3xl font-black text-blue-600 leading-none">{level}</span>
        </div>
        <div className="text-right">
          <span className="text-gray-400 text-xs font-medium">{Math.floor(exp)} / {nextLevelExp} XP</span>
        </div>
      </div>
      <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
        <div 
          className="bg-blue-600 h-full transition-all duration-500 ease-out" 
          style={{ width: `${Math.max(5, progress)}%` }}
        />
      </div>
    </div>
  );
};

export default XPBar;

import React, { useEffect, useState } from 'react';
import { useAppState } from '../store/AppContext';
import { getMotivationalQuote } from '../services/aiService';
import XPBar from '../components/dashboard/XPBar';
import NextStep from '../components/dashboard/NextStep';
import ActivityHeatmap from '../components/dashboard/ActivityHeatmap';
import { Clock, Zap, Target } from 'lucide-react';

const QUOTES = [
  "The best time to learn was yesterday. The second best time is now.",
  "Your potential is infinite. Your time is not. Get to work.",
  "Don't stop until you're proud. Or at least finished.",
  "Progress is progress, no matter how small. But maybe try being a bit faster?",
  "The AI is watching. Make it proud.",
  "Consistency is the key. Don't let your streak die.",
  "You're doing great! (For a human).",
  "Knowledge is power. Power requires effort. Effort requires you to start.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "Focus like a monk, execute like a machine."
];

const Dashboard = () => {
  const { state } = useAppState();
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  };

  const monkPercentage = state.stats.totalTime > 0 
    ? Math.round((state.stats.monkTime / state.stats.totalTime) * 100) 
    : 0;

  return (
    <div className="p-4 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
        <p className="text-lg md:text-xl font-medium text-gray-600 italic leading-tight">"{quote}"</p>
      </header>

      <XPBar exp={state.user.exp} />

      <NextStep courses={state.courses} />

      <section className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-orange-500 mb-1">
            <Clock size={16} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Time</span>
          </div>
          <div className="text-xl font-black">{formatTime(state.stats.totalTime)}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-purple-500 mb-1">
            <Zap size={16} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Monk Ratio</span>
          </div>
          <div className="text-xl font-black">{monkPercentage}%</div>
        </div>
      </section>

      <ActivityHeatmap heatmap={state.stats.heatmap} />

      <section className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <h3 className="text-gray-500 text-xs font-bold uppercase mb-3 flex items-center gap-2">
          <Target size={14} /> Quick Stats
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Daily Streak</span>
            <span className="font-bold text-orange-500">{state.user.streak} days 🔥</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Monk Minutes</span>
            <span className="font-bold text-purple-500">{Math.floor(state.stats.monkTime / 60)}m 🧘</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

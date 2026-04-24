import React, { createContext, useContext, useState, useEffect } from 'react';
import initialData from '../initialData.json';

interface User {
  exp: number;
  level: number;
  streak: number;
  inventory: string[];
  theme: string;
}

interface Stats {
  totalTime: number;
  monkTime: number;
  heatmap: Record<string, number>;
}

interface Task {
  type: 'task' | 'test';
  id: string;
  title: string;
  materials: string;
  aiPrompt: string;
  status: 'incomplete' | 'complete';
  chatHistory: any[];
}

interface Course {
  id: string;
  title: string;
  status: 'in-progress' | 'completed';
  flow: Task[];
}

interface AppState {
  user: User;
  stats: Stats;
  courses: Course[];
}

interface AppContextType {
  state: AppState;
  isMonkMode: boolean;
  setMonkMode: (active: boolean) => void;
  updateUser: (user: Partial<User>) => void;
  updateStats: (stats: Partial<Stats>) => void;
  incrementStats: (seconds: number, isMonk: boolean) => void;
  updateCourse: (courseId: string, updates: Partial<Course>) => void;
  updateTask: (courseId: string, taskId: string, updates: Partial<Task>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'fastlearn_data';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMonkMode, setIsMonkMode] = useState(false);
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialData;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    
    // Apply theme
    const themes = ['default', 'midnight', 'e-ink'];
    themes.forEach(t => document.body.classList.remove(`theme-${t}`));
    document.body.classList.add(`theme-${state.user.theme}`);
  }, [state]);

  useEffect(() => {
    if (isMonkMode) {
      document.body.classList.add('grayscale', 'contrast-125');
    } else {
      document.body.classList.remove('grayscale', 'contrast-125');
    }
  }, [isMonkMode]);

  const setMonkMode = (active: boolean) => {
    setIsMonkMode(active);
  };

  const updateUser = (userUpdates: Partial<User>) => {
    setState(prev => ({ ...prev, user: { ...prev.user, ...userUpdates } }));
  };

  const updateStats = (statsUpdates: Partial<Stats>) => {
    setState(prev => {
      const newStats = { ...prev.stats };
      
      if (statsUpdates.totalTime !== undefined) newStats.totalTime = statsUpdates.totalTime;
      if (statsUpdates.monkTime !== undefined) newStats.monkTime = statsUpdates.monkTime;
      
      if (statsUpdates.heatmap) {
        newStats.heatmap = { ...prev.stats.heatmap };
        Object.entries(statsUpdates.heatmap).forEach(([date, seconds]) => {
          newStats.heatmap[date] = (newStats.heatmap[date] || 0) + seconds;
        });
      }
      
      return { ...prev, stats: newStats };
    });
  };

  const incrementStats = (seconds: number, isMonk: boolean) => {
    const today = new Date().toISOString().split('T')[0];
    updateStats({
      totalTime: state.stats.totalTime + seconds,
      monkTime: isMonk ? state.stats.monkTime + seconds : state.stats.monkTime,
      heatmap: { [today]: seconds }
    });
  };

  const updateCourse = (courseId: string, updates: Partial<Course>) => {
    setState(prev => ({
      ...prev,
      courses: prev.courses.map(c => c.id === courseId ? { ...c, ...updates } : c)
    }));
  };

  const updateTask = (courseId: string, taskId: string, updates: Partial<Task>) => {
    setState(prev => ({
      ...prev,
      courses: prev.courses.map(c => 
        c.id === courseId 
          ? { 
              ...c, 
              flow: c.flow.map(t => t.id === taskId ? { ...t, ...updates } : t) 
            } 
          : c
      )
    }));
  };

  return (
    <AppContext.Provider value={{ state, isMonkMode, setMonkMode, updateUser, updateStats, incrementStats, updateCourse, updateTask }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppState must be used within AppProvider');
  return context;
};

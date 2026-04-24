import { useEffect, useRef, useState } from 'react';
import { useAppState } from '../store/AppContext';

export const useTimeTracker = () => {
  const { isMonkMode, setMonkMode, incrementStats } = useAppState();
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsPaused(true);
        if (isMonkMode) {
          console.log('Monk Mode Broken: Tab Hidden');
          setSessionSeconds(0);
          setMonkMode(false);
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          }
        }
      } else {
        setIsPaused(false);
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && isMonkMode) {
        console.log('Monk Mode Broken: Fullscreen Exited');
        setSessionSeconds(0);
        setMonkMode(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isMonkMode, setMonkMode]);

  useEffect(() => {
    if (!isPaused) {
      timerRef.current = window.setInterval(() => {
        setSessionSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused]);

  const syncToGlobal = () => {
    if (sessionSeconds > 0) {
      incrementStats(sessionSeconds, isMonkMode);
      setSessionSeconds(0);
    }
  };

  const toggleMonkMode = () => {
    if (!isMonkMode) {
      document.documentElement.requestFullscreen().then(() => {
        setMonkMode(true);
      }).catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      }
      setMonkMode(false);
    }
  };

  return { sessionSeconds, isPaused, syncToGlobal, toggleMonkMode, isMonkMode };
};

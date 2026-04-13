import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Theme, TaskHistory, UserProfile } from '../types';

interface AppState {
  theme: Theme;
  profile: UserProfile;
  history: TaskHistory[];
  setTheme: (theme: Theme) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  addToHistory: (task: Omit<TaskHistory, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  toggleFavorite: (toolId: string) => void;
}

const defaultProfile: UserProfile = {
  name: 'Usuário',
  avatar: '',
  theme: 'dark',
  recentTools: [],
  favoriteTools: [],
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('ot-theme');
    return (saved as Theme) || 'dark';
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('ot-profile');
    return saved ? JSON.parse(saved) : defaultProfile;
  });

  const [history, setHistory] = useState<TaskHistory[]>(() => {
    const saved = localStorage.getItem('ot-history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('ot-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ot-profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('ot-history', JSON.stringify(history));
  }, [history]);

  const setTheme = (theme: Theme) => {
    setThemeState(theme);
    setProfile(prev => ({ ...prev, theme }));
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const addToHistory = (task: Omit<TaskHistory, 'id' | 'timestamp'>) => {
    const newTask: TaskHistory = {
      ...task,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    setHistory(prev => [newTask, ...prev.slice(0, 99)]);
  };

  const clearHistory = () => setHistory([]);

  const toggleFavorite = (toolId: string) => {
    setProfile(prev => ({
      ...prev,
      favoriteTools: prev.favoriteTools.includes(toolId)
        ? prev.favoriteTools.filter(id => id !== toolId)
        : [...prev.favoriteTools, toolId],
    }));
  };

  return (
    <AppContext.Provider value={{
      theme,
      profile,
      history,
      setTheme,
      updateProfile,
      addToHistory,
      clearHistory,
      toggleFavorite,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type AppMode = 'Test' | 'Production';

interface ModeContextType {
  // State
  mode: AppMode;
  isProduction: boolean;
  isTest: boolean;
  
  // Actions
  toggleMode: () => void;
  setMode: (mode: AppMode) => void;
  setTestMode: () => void;
  setProductionMode: () => void;
  
  // Metadata
  modeConfig: {
    label: string;
    color: string;
    backgroundColor: string;
    description: string;
  };
}

interface ModeProviderProps {
  children: ReactNode;
  defaultMode?: AppMode;
  persistKey?: string;
}

const ModeContext = createContext<ModeContextType | undefined>(undefined);

// Mode configuration for consistent styling across the app
const MODE_CONFIG = {
  Test: {
    label: 'Test Mode',
    color: '#7C847C',
    backgroundColor: '#f8f9fa',
    description: 'Testing environment with mock data'
  },
  Production: {
    label: 'Production Mode',
    color: '#02D64F',
    backgroundColor: '#f0f9f0',
    description: 'Live environment with real data'
  }
};

export const ModeProvider: React.FC<ModeProviderProps> = ({ 
  children, 
  defaultMode = 'Test',
  persistKey = 'appMode'
}) => {
  const [mode, setModeState] = useState<AppMode>(() => {
    // Initialize from localStorage or use default
    try {
      const saved = localStorage.getItem(persistKey);
      if (saved === 'Test' || saved === 'Production') {
        return saved as AppMode;
      }
    } catch (error) {
      console.warn('Failed to read mode from localStorage:', error);
    }
    return defaultMode;
  });

  // Mode setters
  const setMode = (newMode: AppMode) => {
    setModeState(newMode);
  };

  const toggleMode = () => {
    setModeState(current => current === 'Production' ? 'Test' : 'Production');
  };

  const setTestMode = () => {
    setModeState('Test');
  };

  const setProductionMode = () => {
    setModeState('Production');
  };

  // Derived state
  const isProduction = mode === 'Production';
  const isTest = mode === 'Test';
  const modeConfig = MODE_CONFIG[mode];

  // Effects
  useEffect(() => {
    // Persist to localStorage
    try {
      localStorage.setItem(persistKey, mode);
    } catch (error) {
      console.warn('Failed to save mode to localStorage:', error);
    }

    // Broadcast to other tabs/windows
    const broadcastMode = () => {
      try {
        localStorage.setItem(`${persistKey}_broadcast`, `${mode}:${Date.now()}`);
      } catch (error) {
        console.warn('Failed to broadcast mode change:', error);
      }
    };

    // Dispatch custom event for non-React parts
    window.dispatchEvent(new CustomEvent('appModeChanged', { 
      detail: { 
        mode,
        isProduction,
        isTest,
        config: modeConfig
      } 
    }));

    broadcastMode();
  }, [mode, isProduction, isTest, modeConfig, persistKey]);

  // Listen for mode changes from other tabs
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === `${persistKey}_broadcast` && event.newValue) {
        const [newMode] = event.newValue.split(':');
        if (newMode === 'Test' || newMode === 'Production') {
          setModeState(newMode as AppMode);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [persistKey]);

  const value: ModeContextType = {
    // State
    mode,
    isProduction,
    isTest,
    
    // Actions
    toggleMode,
    setMode,
    setTestMode,
    setProductionMode,
    
    // Metadata
    modeConfig
  };

  return (
    <ModeContext.Provider value={value}>
      {children}
    </ModeContext.Provider>
  );
};

export const useMode = (): ModeContextType => {
  const context = useContext(ModeContext);
  if (context === undefined) {
    throw new Error('useMode must be used within a ModeProvider');
  }
  return context;
};

// Convenience hooks for specific use cases
export const useModeToggle = () => {
  const { toggleMode, mode } = useMode();
  return { toggleMode, currentMode: mode };
};

export const useModeConfig = () => {
  const { modeConfig, isProduction, isTest } = useMode();
  return { modeConfig, isProduction, isTest };
};

export const useProductionMode = () => {
  const { isProduction, setProductionMode } = useMode();
  return { isProduction, setProductionMode };
};

export const useTestMode = () => {
  const { isTest, setTestMode } = useMode();
  return { isTest, setTestMode };
};
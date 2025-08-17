import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

interface UseAppStateProps {
  onForeground?: () => void;
  onBackground?: () => void;
  onChange?: (state: AppStateStatus) => void;
}

export const useAppState = ({ onForeground, onBackground, onChange }: UseAppStateProps) => {
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        // App has come to the foreground
        onForeground?.();
      } else if (appState.current === 'active' && nextAppState.match(/inactive|background/)) {
        // App has gone to the background
        onBackground?.();
      }

      appState.current = nextAppState;
      onChange?.(nextAppState);
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => subscription?.remove();
  }, [onForeground, onBackground, onChange]);

  return appState.current;
};
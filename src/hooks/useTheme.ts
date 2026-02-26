import { useState, useEffect, useCallback } from 'react';
import type { ThemeMode, ThemeColors } from '@/types';
import { lightTheme, darkTheme } from '@/constants/theme';
import { loadFromStorage, saveToStorage } from '@/utils/helpers';

function getSystemTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(() => {
    return loadFromStorage<ThemeMode>('theme', getSystemTheme());
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', mode === 'dark' ? '#000000' : '#F5F5F7');
    }
    saveToStorage('theme', mode);
  }, [mode]);

  const toggle = useCallback(() => {
    setMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const colors: ThemeColors = mode === 'dark' ? darkTheme : lightTheme;

  return { mode, toggle, colors };
}

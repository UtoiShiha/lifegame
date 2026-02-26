import type { ThemeColors } from '@/types';

export const lightTheme: ThemeColors = {
  bg: '#F5F5F7',
  surface: 'rgba(255,255,255,0.72)',
  surfaceBorder: 'rgba(0,0,0,0.08)',
  cellAlive: '#1D1D1F',
  cellDead: '#F5F5F7',
  gridLine: 'rgba(0,0,0,0.06)',
  accent: '#0071E3',
  text: '#1D1D1F',
  textSecondary: 'rgba(0,0,0,0.5)',
};

export const darkTheme: ThemeColors = {
  bg: '#000000',
  surface: 'rgba(44,44,46,0.72)',
  surfaceBorder: 'rgba(255,255,255,0.08)',
  cellAlive: '#F5F5F7',
  cellDead: '#000000',
  gridLine: 'rgba(255,255,255,0.06)',
  accent: '#0A84FF',
  text: '#F5F5F7',
  textSecondary: 'rgba(255,255,255,0.5)',
};

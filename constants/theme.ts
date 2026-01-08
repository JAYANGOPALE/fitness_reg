/**
 * Modern Fitness Theme
 * A vibrant, energetic, and clean color palette.
 */

import { Platform } from 'react-native';

const tintColorLight = '#4F46E5'; // Indigo 600
const tintColorDark = '#818CF8';  // Indigo 400

export const Colors = {
  light: {
    text: '#1F2937', // Cool Gray 900
    textSecondary: '#6B7280', // Cool Gray 500
    background: '#F3F4F6', // Cool Gray 100
    card: '#FFFFFF',
    tint: tintColorLight,
    icon: '#6B7280',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: tintColorLight,
    primary: '#4F46E5', // Indigo 600
    secondary: '#10B981', // Emerald 500
    accent: '#F59E0B', // Amber 500
    error: '#EF4444',
    border: '#E5E7EB',
  },
  dark: {
    text: '#F9FAFB', // Cool Gray 50
    textSecondary: '#9CA3AF', // Cool Gray 400
    background: '#111827', // Cool Gray 900
    card: '#1F2937', // Cool Gray 800
    tint: tintColorDark,
    icon: '#9CA3AF',
    tabIconDefault: '#6B7280',
    tabIconSelected: tintColorDark,
    primary: '#818CF8', // Indigo 400
    secondary: '#34D399', // Emerald 400
    accent: '#FBBF24', // Amber 400
    error: '#F87171',
    border: '#374151',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', sans-serif",
    mono: "SFMono-Regular, Consolas, monospace",
  },
});
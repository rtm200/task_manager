/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#1a1a1a',
    background: '#fdfdfd',
    tint: '#1a1a1a',
    icon: '#64748b',
    tabIconDefault: '#64748b',
    tabIconSelected: '#1a1a1a',
    card: '#ffffff',
    border: '#e2e8f0',
    muted: '#f1f5f9',
    mutedText: '#64748b',
    primary: '#1a1a1a',
    accent: '#f59e0b',
    destructive: '#ef4444',
  },
  dark: {
    text: '#f8fafc',
    background: '#0f172a',
    tint: '#f8fafc',
    icon: '#94a3b8',
    tabIconDefault: '#94a3b8',
    tabIconSelected: '#f8fafc',
    card: '#1e293b',
    border: '#334155',
    muted: '#1e293b',
    mutedText: '#94a3b8',
    primary: '#f8fafc',
    accent: '#f59e0b',
    destructive: '#ef4444',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

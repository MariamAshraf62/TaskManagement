/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#FBFBFC',
          dark: '#0F1113',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#17191C',
        },
        border: {
          DEFAULT: '#E7E8EA',
          dark: '#2A2D31',
        },
        ink: {
          DEFAULT: '#1A1D21',
          dim: '#6B7076',
          dark: '#EDEEF0',
          'dim-dark': '#8B9096',
        },
        accent: {
          50: '#F1F0FE',
          100: '#E3E1FD',
          300: '#B3ADF9',
          500: '#5B54EE',
          600: '#4A42E8',
          700: '#3B34C4',
        },
        success: { 100: '#DCFAE6', 500: '#17B26A', 700: '#0B7A47' },
        warning: { 100: '#FEF0C7', 500: '#F79009', 700: '#B54708' },
        danger: { 100: '#FEE4E2', 500: '#F04438', 700: '#B42318' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16, 24, 40, 0.04), 0 4px 12px -2px rgba(16, 24, 40, 0.06)',
        card: '0 2px 4px rgba(16, 24, 40, 0.04), 0 8px 24px -4px rgba(16, 24, 40, 0.08)',
        popover: '0 4px 8px rgba(16, 24, 40, 0.06), 0 16px 40px -8px rgba(16, 24, 40, 0.14)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
      keyframes: {
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        'slide-up': { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
      animation: {
        'fade-in': 'fade-in 0.15s ease-out',
        'slide-up': 'slide-up 0.2s ease-out',
      },
    },
  },
  plugins: [],
};

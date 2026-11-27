import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './public/**/*.{html,js}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#8dfa04', light: '#a8fc0d', deep: '#05c803', dark: '#080b0a' },
        bg: { canvas: '#080b0a', surface: '#101613', 'surface-raised': '#16201a', input: '#0a0f0c' },
        border: { subtle: '#1f2924', strong: '#26302a', btn: '#2c3731' },
        text: { heading: '#eef2ee', body: '#e6ebe8', muted: '#9aa4a0', dim: '#7d8a82' },
        status: { danger: '#fb7185', warning: '#fbbf24' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['DM Mono', 'JetBrains Mono', 'monospace'],
      },
      borderRadius: { card: '18px', panel: '24px' },
    },
  },
  plugins: [],
};

export default config;

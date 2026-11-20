/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        signage: {
          dark: '#0f172a',
          card: '#1e293b',
          accent: '#e11d48',
          gold: '#f59e0b',
          cyan: '#06b6d4',
          neon: '#10b981',
        },
      },
    },
  },
  plugins: [],
};

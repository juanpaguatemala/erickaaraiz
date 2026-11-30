import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta: rosa empolvado, beige, blanco, champagne y dorado discreto
        rosa: { 50: '#fbf4f3', 100: '#f6e7e5', 200: '#edd0cc', 300: '#e0b2ac', 400: '#cf9189', 500: '#b9746c', 600: '#9c5c55', 700: '#7d4842' },
        beige: { 50: '#fbf8f3', 100: '#f4ede2', 200: '#e9dcc8', 300: '#d9c5a7' },
        champagne: { 100: '#f7efe1', 200: '#efe0c4', 300: '#e3cda3' },
        oro: { 400: '#c8a96a', 500: '#b08f4f', 600: '#8f733d' },
        tinta: { 700: '#4a3b38', 800: '#3a2e2b', 900: '#2a211f' },
      },
      fontFamily: {
        serif: ['"Bodoni Moda Variable"', 'Didot', 'Georgia', 'serif'],
        sans: ['"Jost Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: { suave: '0 10px 30px -12px rgba(122, 82, 72, 0.25)' },
    },
  },
  plugins: [],
} satisfies Config;

import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Rosa malva (acentos, palabras en letra manuscrita, íconos)
        rosa: { 50: '#fdf6f8', 100: '#f9e8ed', 200: '#f2d3dc', 300: '#e6b2c2', 400: '#d78aa3', 500: '#c46a8a', 600: '#a94f71', 700: '#8a3c5a' },
        // Ciruela profundo (botones, pie de página, tarjeta de llamada a la acción)
        ciruela: { 500: '#7d3456', 600: '#6a2848', 700: '#58203c', 800: '#461830' },
        beige: { 50: '#fcf8f8', 100: '#f6eced', 200: '#ecdcdf', 300: '#dcc3c8' },
        champagne: { 100: '#f8eef0', 200: '#f1dde2', 300: '#e6c8d0' },
        // "oro" se conserva como nombre: ahora es un malva suave para filetes y bordes
        oro: { 400: '#d9a9b8', 500: '#c4899d', 600: '#a96d82' },
        tinta: { 700: '#5e4650', 800: '#45303a', 900: '#33202a' },
      },
      fontFamily: {
        serif: ['"Playfair Display Variable"', 'Georgia', 'serif'],
        sans: ['"Jost Variable"', 'system-ui', 'sans-serif'],
        script: ['"Great Vibes"', 'cursive'],
      },
      boxShadow: {
        suave: '0 18px 40px -22px rgba(88, 32, 60, 0.35)',
        tarjeta: '0 10px 30px -18px rgba(88, 32, 60, 0.30)',
      },
    },
  },
  plugins: [],
} satisfies Config;

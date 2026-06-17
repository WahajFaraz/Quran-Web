/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9f5',
          100: '#d9f0e3',
          200: '#b3e1c7',
          300: '#80cba3',
          400: '#4db07f',
          500: '#2d8a5e',
          600: '#1a6e48',
          700: '#14583a',
          800: '#12472f',
          900: '#0f3a27',
          950: '#082015',
        },
        gold: {
          50: '#fdf8e8',
          100: '#faedc4',
          200: '#f5d98c',
          300: '#efc04f',
          400: '#e8a820',
          500: '#d4921a',
          600: '#b07315',
          700: '#8c5415',
          800: '#744318',
          900: '#63381a',
        },
        islamic: {
          green: '#1a5c3a',
          dark: '#0d1f17',
          light: '#e8f5e9',
          pattern: '#2d4a3e',
        }
      },
      fontFamily: {
        arabic: ['"Noto Naskh Arabic"', '"Amiri"', '"Scheherazade New"', 'serif'],
        amiri: ['"Amiri"', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'islamic-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M30 0l30 30-30 30L0 30z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        'islamic-pattern-dark': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.05'%3E%3Cpath d='M30 0l30 30-30 30L0 30z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(45, 138, 94, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(45, 138, 94, 0.8)' },
        },
      },
    },
  },
  plugins: [],
};

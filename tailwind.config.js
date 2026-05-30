/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // "Quiet personal study desk" palette — parchment, forest, muted gold.
        parchment: {
          50: '#fdfbf6',
          100: '#f7f3e9',
          200: '#efe7d3',
          300: '#e3d6b8',
          400: '#d4c197',
        },
        forest: {
          50: '#e9f1f0',
          100: '#c7dad8',
          400: '#2f6f6b',
          500: '#1f5754',
          600: '#16403e',
          700: '#0f3d3e',
          800: '#0b2d2d',
          900: '#072020',
        },
        gold: {
          300: '#e6cf9c',
          400: '#d8b769',
          500: '#c79a3f',
          600: '#a87f2e',
        },
        // Curriculum stage accents
        stage: {
          blue: '#3b6fb0',
          turquoise: '#2f9c95',
          amber: '#cf8a39',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        arabic: [
          '"Amiri Quran"',
          '"Amiri"',
          '"Noto Naskh Arabic"',
          '"Traditional Arabic"',
          'serif',
        ],
      },
      borderRadius: {
        xl: '0.9rem',
        '2xl': '1.25rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 61, 62, 0.04), 0 8px 24px -12px rgba(15, 61, 62, 0.18)',
        'card-hover': '0 2px 4px rgba(15, 61, 62, 0.06), 0 16px 40px -16px rgba(15, 61, 62, 0.28)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out',
      },
    },
  },
  plugins: [],
};

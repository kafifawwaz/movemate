/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Primary — Steel Blue
        primary: {
          50: '#EEF5FA',
          100: '#D6E6F2',
          200: '#ADCDE4',
          300: '#7FAFD1',
          400: '#4C8AB8',
          500: '#2C73A3',
          600: '#1E6091',
          700: '#194F77',
          800: '#143F5F',
          900: '#0F3049',
          DEFAULT: '#1E6091',
        },
        // Secondary / Tint — Soft Sky Blue
        tint: {
          DEFAULT: '#E0F2FE',
          dark: '#BAE0FA',
        },
        // Aksen / Peringatan — Warm Amber
        accent: {
          DEFAULT: '#F59E0B',
          light: '#FEF3C7',
          dark: '#B45309',
        },
        // Background sekunder — Cool Off-White
        canvas: '#F8FAFC',
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.06)',
        float: '0 10px 40px rgba(15, 23, 42, 0.18)',
      },
      keyframes: {
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(-8px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'toast-in': 'toast-in 0.25s ease-out',
        'fade-in': 'fade-in 0.2s ease-out',
        'pop-in': 'pop-in 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up': 'slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
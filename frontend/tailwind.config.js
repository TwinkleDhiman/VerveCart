/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        coral: {
          DEFAULT: '#FF6B5E',
          hover: '#F25548',
          light: '#FFF1F0',
        },
        teal: {
          DEFAULT: '#20B2AA',
          hover: '#1A9891',
          light: '#E9F8F7',
        },
        sky: {
          DEFAULT: '#4DA8DA',
          light: '#EDF6FB',
        },
        warmYellow: {
          DEFAULT: '#FFC857',
          light: '#FFF8E7',
        },
        softGreen: {
          DEFAULT: '#78C6A3',
          light: '#EEF8F3',
        },
        charcoal: '#273444',
        muted: '#64748B',
        surface: '#F8FAFC',
        borderGray: '#E5E7EB',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(39, 52, 68, 0.05)',
        cardHover: '0 10px 28px rgba(39, 52, 68, 0.09)',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0A66FF',
          blue: '#0A66FF',
          cyan: '#06B6D4',
        },
        surface: {
          light: '#F1F5F9',
          card: '#FFFFFF',
          dark: '#0F172A',
        },
      },
      backgroundImage: {
        'primary-gradient': 'linear-gradient(135deg, #0A66FF 0%, #06B6D4 100%)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '1rem',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.04)',
        'soft-dark': '0 4px 20px -2px rgba(0, 0, 0, 0.35)',
      },
    },
  },
  plugins: [],
};

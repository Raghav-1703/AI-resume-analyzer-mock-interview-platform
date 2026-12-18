/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0767FA',
          blue: '#0767FA',
          cyan: '#00B6DC',
        },
        surface: {
          light: '#F1F5F9',
          card: '#FFFFFF',
          dark: '#0F172A',
        },
        ink: {
          heading: '#0F172B',
          body: '#45556C',
          muted: '#62748E',
        },
        badge: {
          bg: '#DCE9FA',
          text: '#155DFB',
        },
        feature: {
          blue: '#2B7FFF',
          cyan: '#00B8DA',
          green: '#00BC7D',
        },
        hero: {
          blob: '#DFEBFB',
        },
      },
      backgroundImage: {
        'primary-gradient': 'linear-gradient(to right, #0767FA, #00B6DC)',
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

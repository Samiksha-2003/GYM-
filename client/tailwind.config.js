/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        fadeIn: 'fadeIn 0.5s ease-out both',
        slideUp: 'slideUp 0.7s ease-out both',
        zoomIn: 'zoomIn 0.5s ease-out both',
        'slam': 'slam 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) both',
        'glitch': 'glitch 1s linear infinite',
        'tremble': 'tremble 0.1s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        zoomIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        slam: {
          '0%': { transform: 'scale(3)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        glitch: {
          '2%, 64%': { transform: 'translate(2px,0) skew(0deg)' },
          '4%, 60%': { transform: 'translate(-2px,0) skew(0deg)' },
          '62%': { transform: 'translate(0,0) skew(5deg)' },
        },
        tremble: {
          '0%': { transform: 'translate(1px, 1px)' },
          '25%': { transform: 'translate(-1px, -1px)' },
          '50%': { transform: 'translate(-1px, 1px)' },
          '75%': { transform: 'translate(1px, -1px)' },
          '100%': { transform: 'translate(1px, 1px)' },
        },
      },
    },
  },
  plugins: [],
} 
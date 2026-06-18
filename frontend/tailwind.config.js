/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0b10',
        surface: 'rgba(20, 22, 37, 0.6)',
        primary: '#4f46e5',
        primaryGlow: '#818cf8',
        secondary: '#9333ea',
        secondaryGlow: '#c084fc',
        accent: '#06b6d4',
        accentGlow: '#67e8f9',
        floating: '#3b82f6', // blue
        stabilizing: '#eab308', // yellow
        fixed: '#22c55e', // green
      },
      backgroundImage: {
        'space-gradient': 'radial-gradient(ellipse at top, #1b2735 0%, #090a0f 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}

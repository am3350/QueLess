/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#4F46E5',     // Vibrant Indigo
          secondary: '#06B6D4',   // Vibrant Cyan
          accent: '#10B981',      // Vibrant Emerald
          warning: '#F59E0B',     // Vibrant Amber
          danger: '#EF4444',      // Vibrant Red
          bgDark: '#F8FAFC',      // Bright slate-50
          bgLight: '#F8FAFC',
          surfDark: '#FFFFFF',    // White card background
          surfLight: '#FFFFFF',
          textDark: '#0F172A',    // Deep slate-900
          textLight: '#0F172A'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif']
      }
    }
  },
  plugins: []
}

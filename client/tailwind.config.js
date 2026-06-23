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
          primary: '#6366F1',     // indigo
          secondary: '#8B5CF6',   // violet
          accent: '#10B981',      // emerald green
          warning: '#F59E0B',     // warning orange
          danger: '#EF4444',      // danger red
          bgDark: '#0F0F1A',      // dark navy background
          bgLight: '#F8FAFC',     // light background
          surfDark: '#1A1A2E',    // dark surface
          surfLight: '#FFFFFF',   // light surface
          textDark: '#E2E8F0',    // dark text
          textLight: '#1E293B'    // light text
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif']
      }
    }
  },
  plugins: []
}

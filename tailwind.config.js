/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./App.tsx",
    "./main.tsx"
  ],
  theme: {
    extend: {
      fontFamily: {
        cairo: ['Cairo', 'sans-serif'],
      },
      colors: {
        glass: {
          50: 'rgba(255, 255, 255, 0.4)',
          100: 'rgba(255, 255, 255, 0.6)',
          200: 'rgba(255, 255, 255, 0.7)',
          300: 'rgba(255, 255, 255, 0.8)',
          400: 'rgba(255, 255, 255, 0.9)',
          border: 'rgba(255, 255, 255, 0.5)',
          text: '#1e293b',
        },
        primary: {
          DEFAULT: '#4f46e5',
          light: '#818cf8',
          dark: '#3730a3',
        }
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.1)',
        'glass-sm': '0 4px 16px 0 rgba(31, 38, 135, 0.05)',
        'neumorph': '20px 20px 60px #d1d5db, -20px -20px 60px #ffffff',
        'neumorph-sm': '6px 6px 12px #c9ccd1, -6px -6px 12px #ffffff',
        'neumorph-inset': 'inset 6px 6px 12px #c9ccd1, inset -6px -6px 12px #ffffff',
        'floating': '0 10px 40px -10px rgba(0,0,0,0.1)'
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
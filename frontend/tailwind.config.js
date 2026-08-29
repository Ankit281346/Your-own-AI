/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#06060a',
          900: '#0b0c14',
          850: '#10121d',
          800: '#161826',
          750: '#1d1f30',
          700: '#26283d',
          600: '#383b56',
          500: '#525575',
        },
        brand: {
          cyan: '#00d9ff',
          violet: '#a855f7',
          purple: '#6366f1',
          emerald: '#10b981',
          amber: '#f59e0b',
          rose: '#f43f5e',
        },
        cat: {
          cs: '#00d9ff',
          math: '#b388ff',
          food: '#ffb74d',
          sports: '#69f0ae',
          doc: '#34d399',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px -3px rgba(0, 217, 255, 0.35)',
        'glow-purple': '0 0 25px -3px rgba(99, 102, 241, 0.4)',
        'glow-emerald': '0 0 20px -3px rgba(16, 185, 129, 0.35)',
        'glow-amber': '0 0 20px -3px rgba(245, 158, 11, 0.35)',
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './features/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        void: '#0b0c0f',
        abyss: '#121418',
        deep: '#171a20',
        surface: '#1f232b',
        panel: '#242a34',
        border: '#323a46',
        muted: '#46505f',
        plasma: '#7bd7c4',
        ion: '#5fb8c8',
        pulse: '#8bb6b0',
        spark: '#a7e3d8',
        ember: '#d9c7a4',
        glow: '#8fe0c9',
        danger: '#ff7a7a',
        text: {
          primary: '#f4f2ee',
          secondary: '#d2cbc0',
          muted: '#a8a296',
          ghost: '#6e6a61',
        }
      },
      backgroundImage: {
        'grid-pattern': `radial-gradient(circle at 1px 1px, rgba(167,227,216,0.12) 1px, transparent 0)`,
        'plasma-gradient': 'linear-gradient(135deg, rgba(123,215,196,0.2), rgba(217,199,164,0.2))',
        'void-gradient': 'linear-gradient(180deg, #0b0c0f 0%, #171a20 100%)',
        'halo-gradient': 'radial-gradient(circle at 50% 0%, rgba(217,199,164,0.18), transparent 60%)',
        'aurora-gradient': 'conic-gradient(from 130deg at 50% 40%, rgba(123,215,196,0.12), rgba(143,224,201,0.12), rgba(217,199,164,0.12), rgba(123,215,196,0.12))',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 18px rgba(47,212,255,0.28)' },
          '50%': { boxShadow: '0 0 38px rgba(47,212,255,0.55)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'scan': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'typing': {
          '0%, 60%, 100%': { opacity: '0.3', transform: 'scale(0.85)' },
          '30%': { opacity: '1', transform: 'scale(1.2)' },
        },
        'breathe': {
          '0%, 100%': { transform: 'scale(0.98)', opacity: '0.7' },
          '50%': { transform: 'scale(1)', opacity: '1' },
        },
        'drift': {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(-10px, 12px, 0)' },
          '100%': { transform: 'translate3d(0, 0, 0)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.85)', opacity: '0.6' },
          '100%': { transform: 'scale(1.35)', opacity: '0' },
        }
      },
      animation: {
        'pulse-glow': 'pulse-glow 2.6s ease-in-out infinite',
        'shimmer': 'shimmer 2.2s linear infinite',
        'float': 'float 3.4s ease-in-out infinite',
        'scan': 'scan 10s linear infinite',
        'typing': 'typing 1.2s ease-in-out infinite',
        'breathe': 'breathe 4s ease-in-out infinite',
        'drift': 'drift 14s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2s ease-out infinite',
      }
    },
  },
  plugins: [],
};

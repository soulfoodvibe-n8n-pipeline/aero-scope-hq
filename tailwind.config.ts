import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Florida Color Palette
        ocean: {
          DEFAULT: '#0077be',
          light: '#33a1d8',
          dark: '#005a94',
        },
        sunset: {
          DEFAULT: '#ff4e50',
          light: '#ff7b7d',
          dark: '#cc3e40',
        },
        palm: {
          DEFAULT: '#228b22',
          light: '#4ea84e',
          dark: '#1a6b1a',
        },
        // Neomorphic Base Colors
        background: '#121212',
        foreground: '#e0e0e0',
        surface: '#1a1a1a',
        'surface-elevated': '#242424',
        muted: {
          DEFAULT: '#2a2a2a',
          foreground: '#9ca3af',
        },
        border: '#333333',
        input: '#1a1a1a',
        ring: '#0077be',
      },
      boxShadow: {
        'neomorph-out': '8px 8px 16px rgba(11, 11, 11, 0.8), -8px -8px 16px rgba(29, 29, 29, 0.4)',
        'neomorph-in': 'inset 8px 8px 16px #0b0b0b, inset -8px -8px 16px #1d1d1d',
        'neomorph-hover': '12px 12px 24px rgba(11, 11, 11, 0.9), -12px -12px 24px rgba(29, 29, 29, 0.5)',
      },
      borderRadius: {
        'neo-sm': '0.5rem',
        'neo-md': '1rem',
        'neo-lg': '1.25rem',
        'neo-xl': '1.5rem',
        'neo-2xl': '2rem',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Courier New', 'monospace'],
        display: ['Inter Display', 'Inter', 'sans-serif'],
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 119, 190, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(0, 119, 190, 0.6)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-up': 'slide-up 0.4s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
        'glow': 'glow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;


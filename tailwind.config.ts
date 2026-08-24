import type { Config } from 'tailwindcss'

/**
 * Nude purple — soft mauve, warm lilac, dusty plum
 * (intentional mauve, not neon SaaS indigo)
 */
const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nude: {
          50: '#FBF8FC',
          100: '#F5EFF7',
          200: '#E9DFEE',
          300: '#D4C2D8',
          400: '#B89ABF',
          500: '#9A7B9E',
          600: '#7D5F82',
          700: '#644A68',
          800: '#4E3A52',
          900: '#3A2B3D',
        },
        mist: '#F7F3F8',
        card: '#FFFFFF',
        ink: {
          DEFAULT: '#2A2230',
          soft: '#5C5363',
          faint: '#8E8496',
        },
        ok: {
          DEFAULT: '#3D7A65',
          soft: '#E6F3EE',
        },
        warn: {
          DEFAULT: '#B07A2A',
          soft: '#F8EFDC',
        },
        danger: {
          DEFAULT: '#B04A5A',
          soft: '#F8E8EB',
        },
      },
      fontFamily: {
        display: ['"Ysabeau Office"', '"Google Sans"', 'system-ui', 'sans-serif'],
        body: ['"Open Sans"', '"PT Sans"', 'system-ui', 'sans-serif'],
        mono: ['"SN Pro"', '"PT Sans"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '2.5rem',
        soft: '1.5rem',
        pill: '999px',
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(74, 50, 82, 0.18), 0 2px 8px -4px rgba(74, 50, 82, 0.08)',
        lift: '0 18px 40px -16px rgba(74, 50, 82, 0.28), 0 6px 14px -6px rgba(74, 50, 82, 0.12)',
        glow: '0 0 0 4px rgba(154, 123, 158, 0.18)',
      },
      backgroundImage: {
        aura:
          'radial-gradient(ellipse 80% 55% at 15% -10%, rgba(184, 154, 191, 0.45), transparent 55%), radial-gradient(ellipse 60% 45% at 90% 10%, rgba(212, 194, 216, 0.5), transparent 50%), radial-gradient(ellipse 50% 40% at 50% 100%, rgba(233, 223, 238, 0.7), transparent 55%)',
      },
      maxWidth: {
        app: '78rem',
      },
    },
  },
  plugins: [],
}

export default config

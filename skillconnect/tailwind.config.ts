import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:           '#08080a',
        surface:      '#111114',
        card:         '#18181c',
        'card-hover': '#1e1e24',
        border:       '#262630',
        'border-h':   '#363642',
        amber:        '#f0a030',
        amber2:       '#e88d1a',
        green:        '#2dd4a0',
        red:          '#f06070',
        blue:         '#5b9cf5',
        purple:       '#a78bfa',
        muted:        '#64647a',
        text:         '#ebebf0',
        text2:        '#9898aa',
      },
      fontFamily: {
        display: ['var(--font-jakarta)', 'sans-serif'],
        mono:    ['var(--font-mono)',    'monospace'],
        body:    ['var(--font-inter)',   'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '12px',
        sm:      '8px',
        xs:      '6px',
        full:    '9999px',
      },
      boxShadow: {
        sm: '0 2px 8px rgba(0,0,0,0.18)',
        md: '0 4px 20px rgba(0,0,0,0.28)',
        lg: '0 8px 40px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
};

export default config;

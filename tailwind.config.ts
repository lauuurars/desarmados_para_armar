import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#f2edde',
        'cream-text': '#f1edde',
        green: '#315132',
        orange: '#da6b34',
        olive: '#a0b83d',
        yellow: '#eec751',
        accent: '#b63d2b',
      },
      fontFamily: {
        display: ['"Old Standard TT"', 'Georgia', 'serif'],
        body: ['"EB Garamond"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;

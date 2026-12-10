/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#05030f',
        card: '#0d0a1c',
        accent: '#8b6cff',
        fg: '#f4f1ff',
        mute: '#a59fc2',
      },
      fontFamily: { sans: ['Montserrat', 'system-ui', 'sans-serif'] },
      boxShadow: { glow: '0 0 40px -8px rgba(124,92,255,.55)' },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        marqueeReverse: { from: { transform: 'translateX(-50%)' }, to: { transform: 'translateX(0)' } },
        float: { '50%': { transform: 'translateY(-8px)' } },
        blink: { '50%': { opacity: '0' } },
      },
      animation: {
        marquee: 'marquee 70s linear infinite',
        'marquee-reverse': 'marqueeReverse 44s linear infinite',
        float: 'float 6s ease-in-out infinite',
        blink: 'blink 1s steps(2) infinite',
      },
    },
  },
  plugins: [],
};

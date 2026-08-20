/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Blossom palette
        blush: {
          50: '#fdf2f2',
          100: '#fde8e8',
          200: '#f7e8e8',
          300: '#f0d0d0',
          400: '#e4a0a0',
          500: '#d47070',
          600: '#c04040',
          700: '#a03030',
        },
        gold: {
          50: '#fdf8ee',
          100: '#faefd4',
          200: '#f3d990',
          300: '#e8bb55',
          400: '#c9a84c',
          500: '#b08a30',
          600: '#8a6820',
        },
        charcoal: {
          50: '#f5f5f7',
          100: '#e8e8ec',
          200: '#c8c8d0',
          300: '#9898a8',
          400: '#686878',
          500: '#484858',
          600: '#2d2d3d',
          700: '#1a1a2e',
          800: '#12121e',
          900: '#0a0a14',
        },
        cream: '#fdf6f0',
      },
      fontFamily: {
        heading: ['Plus Jakarta Sans', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        card: '0 2px 20px rgba(26, 26, 46, 0.08)',
        'card-hover': '0 8px 40px rgba(26, 26, 46, 0.14)',
        gold: '0 4px 24px rgba(201, 168, 76, 0.25)',
      },
      animation: {
        shimmer: 'shimmer 1.5s infinite',
        'count-up': 'count-up 0.6s ease-out',
        'fade-in': 'fade-in 0.4s ease-out',
        'slide-up': 'slide-up 0.4s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

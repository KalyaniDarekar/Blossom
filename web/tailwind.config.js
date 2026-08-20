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
        blush: { 50: '#fdf2f2', 100: '#fde8e8', 200: '#f7e8e8', 300: '#f0d0d0' },
        gold: { 300: '#e8bb55', 400: '#c9a84c', 500: '#b08a30' },
        charcoal: { 700: '#1a1a2e', 600: '#2d2d3d', 300: '#9898a8', 200: '#c8c8d0' },
        cream: '#fdf6f0',
      },
      fontFamily: {
        heading: ['Plus Jakarta Sans', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

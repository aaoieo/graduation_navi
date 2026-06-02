/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        hufs: {
          navy: '#002D56',
          'navy-light': '#003D76',
          'navy-lighter': '#E6EBF2',
        },
      },
    },
  },
  plugins: [],
}

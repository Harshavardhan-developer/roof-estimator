/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Slate-blue + brick-clay: a trade-business palette, not the
        // generic terracotta/cream AI-default.
        ink: '#1C2530',
        slate: '#2F3E4E',
        brick: '#B4472B',
        brickdark: '#8F361F',
        sand: '#EFEAE1',
        sandline: '#DCD5C6'
      },
      fontFamily: {
        display: ['"Archivo Black"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};

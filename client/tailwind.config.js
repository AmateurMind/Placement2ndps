/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        sand: '#F9F5F0',
        linen: '#F2EAD3',
        saffron: '#F4991A',
        forest: '#344F1F',
      },
      boxShadow: {
        soft: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)'
      },
      borderRadius: {
        xl: '0.85rem'
      }
    },
  },
  plugins: [],
}

// tailwind.config.js
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        mintGreen: '#4CAF50',
        brightTurquoise: '#00BFA6',
        lightBlue: '#81D4FA',
        darkGreen: '#2E7D32',
        skyBlue: '#0277BD',
        lightGray: '#E0E0E0',
        darkGray: '#455A64',
        softWhite: '#F5F5F5',
        lightGray: '#E0E0E0',
        lightBlue: '#E3F2FD',
        ligthGreen: '#E8F5E9',
        newPink: '#F4CEE4'
      },
      backgroundColor: theme => ({
        base: '#fdfdfd',
      }),
    },
  },
  plugins: [],
}

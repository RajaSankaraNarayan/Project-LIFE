/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        accent: '#00e5cc',
        gold: '#f5c842',
        dark: '#07070f',
        surface: '#0f0f1a',
        card: '#13131f',
        cardHover: '#1a1a2e',
      },
      fontFamily: {
        head: ['Space Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

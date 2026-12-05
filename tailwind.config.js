module.exports = {
  content: ['./app/**/*.js', './components/**/*.js', './lib/**/*.js'],
  theme: {
    extend: {
      colors: { rose: { brand: '#fd4680', deep: '#e02a66' }, navy: '#16527f', sky: { soft: '#f4f8fb', mist: '#e8f0f7' }, ink: '#333333' },
      fontFamily: {
        sans: ['Lato', 'system-ui', 'sans-serif'],
        display: ['Jost', 'system-ui', 'sans-serif'],
        script: ['Courgette', 'cursive'],
      },
      keyframes: { marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } } },
      animation: { marquee: 'marquee 28s linear infinite' },
    },
  },
  plugins: [],
};

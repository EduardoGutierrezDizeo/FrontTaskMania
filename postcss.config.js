// postcss.config.js

module.exports = {
  plugins: [
    // Usar require() explícitamente fuerza la carga del plugin de PostCSS
    require('tailwindcss'),
    require('autoprefixer'),
  ],
};
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./source/**/*.{blade.php,md}', './source/_assets/js/*.js'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: { ink:'#101829', night:'#0c1019', accent:'#2055ee' },
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
      }
    }
  }
}

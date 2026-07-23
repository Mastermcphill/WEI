// Same token source as apps/web — see that app's tailwind.config.js for the full rationale.
const { brand, themes, semantic, spacing, radii } = require('@wei/ui/tokens');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: brand.accent,
        gold: brand.gold,
        semantic,
        light: themes.light,
        dark: themes.dark,
      },
      spacing,
      borderRadius: radii,
      fontFamily: {
        display: ['var(--font-sora)', 'ui-sans-serif', 'system-ui'],
        body: ['var(--font-inter)', 'ui-sans-serif', 'system-ui'],
      },
    },
  },
  plugins: [],
};

// Pulls colors/spacing/radii/fonts directly from @wei/ui's tokens.ts (compiled to dist/) — one
// source of truth for the palette, shared with whatever apps/admin and apps/mobile eventually
// do. Requires `npm run build --workspace=@wei/ui` to have run at least once (dist/ must exist);
// the monorepo's `turbo run build` dependency graph (turbo.json's `dependsOn: ["^build"]`)
// handles this automatically for `npm run build`, but a fresh `npm run dev` on just this
// workspace needs @wei/ui built first.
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
      // Actual font files are loaded via next/font/google in app/layout.tsx, which exposes them
      // as the --font-sora / --font-inter CSS variables referenced here — this keeps the font
      // *choice* in tokens.ts (Sora/Inter, WEI-DEC-0006) while Next.js owns loading/optimization.
      fontFamily: {
        display: ['var(--font-sora)', 'ui-sans-serif', 'system-ui'],
        body: ['var(--font-inter)', 'ui-sans-serif', 'system-ui'],
      },
    },
  },
  plugins: [],
};

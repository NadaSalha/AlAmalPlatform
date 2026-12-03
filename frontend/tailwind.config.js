/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  // NOTE (theme lock): This project intentionally does NOT enable dark mode.
  // With Tailwind v4 the `dark:` variant is class-based and opt-in ONLY when a
  // `.dark` class exists on an ancestor — see the `@custom-variant dark` rule
  // in src/app/globals.css. OS/browser `prefers-color-scheme` can therefore
  // never change the UI colors.
  theme: {
    extend: {
      fontFamily: {
        cairo: ['Cairo', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

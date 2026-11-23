/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0b0a09",
          900: "#131210",
          800: "#1c1a17",
          700: "#2a2723",
          600: "#3b3732",
          500: "#57514a",
        },
        ivory: {
          50: "#fdfbf7",
          100: "#f8f4ec",
          200: "#efe8da",
          300: "#e2d7c2",
        },
        gold: {
          200: "#f1e3bf",
          300: "#e6cf9a",
          400: "#d4b06a",
          500: "#c19a4b",
          600: "#a87c32",
          700: "#8a6427",
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Manrope"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        luxe: "0 1px 2px rgba(20,18,16,.04), 0 12px 32px -12px rgba(20,18,16,.18)",
        glow: "0 0 0 1px rgba(193,154,75,.35), 0 18px 40px -18px rgba(193,154,75,.45)",
      },
      keyframes: {
        "fade-up": { from: { opacity: 0, transform: "translateY(12px)" }, to: { opacity: 1, transform: "none" } },
        "slide-in": { from: { transform: "translateX(100%)" }, to: { transform: "none" } },
      },
      animation: {
        "fade-up": "fade-up .6s cubic-bezier(.2,.7,.2,1) both",
        "slide-in": "slide-in .35s cubic-bezier(.2,.7,.2,1)",
      },
    },
  },
  plugins: [],
};

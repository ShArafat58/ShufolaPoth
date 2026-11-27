/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Tiro Bangla"', "serif"],
        body: ['"Hind Siliguri"', "sans-serif"],
      },
      colors: {
        leaf: { 300: "#86C29B", 500: "#2E7D32", 700: "#1F5F3B", 900: "#0F2E1D" },
        gold: { 300: "#F2D27A", 500: "#D4A017" },
        risk: { low: "#16A34A", mid: "#EAB308", high: "#DC2626" },
      },
    },
  },
  plugins: [],
};
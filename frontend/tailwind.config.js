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
        // Green + white theme
        leaf: {
          50: "#F4FAF5",
          100: "#E3F2E7",
          200: "#C3E2CC",
          300: "#86C29B",
          400: "#4FA06B",
          500: "#2E7D32",
          600: "#25683F",
          700: "#1F5F3B",
          800: "#174A2E",
          900: "#0F2E1D",
        },
        gold: { 100: "#FBF1D2", 300: "#F2D27A", 500: "#D4A017", 700: "#9A7410" },
        risk: { low: "#16A34A", mid: "#CA8A04", high: "#DC2626" },
      },
      boxShadow: {
        glass: "0 8px 32px rgba(15, 46, 29, 0.18)",
      },
      keyframes: {
        breathe: { "0%, 100%": { transform: "scale(1)" }, "50%": { transform: "scale(1.08)" } },
        "fade-in": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        "marquee-reverse": { from: { transform: "translateX(-50%)" }, to: { transform: "translateX(0)" } },
      },
      animation: {
        breathe: "breathe 2.4s ease-in-out infinite",
        "fade-in": "fade-in 0.35s ease-out both",
        marquee: "marquee 45s linear infinite",
        "marquee-reverse": "marquee-reverse 50s linear infinite",
      },
    },
  },
  plugins: [],
};
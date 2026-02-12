/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        base: "#0a0a0a",
        primary: "#06b6d4",
        secondary: "#10b981",
        accent: "#d4af37",
      },
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px #06b6d4, 0 0 10px #06b6d4" },
          "100%": { boxShadow: "0 0 20px #10b981, 0 0 30px #10b981" },
        },
      },
    },
  },
  plugins: [],
};

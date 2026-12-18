/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./merci.html",
    "./thank-you.html",
    "./funnel.js",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#071221",
          900: "#0B1B32",
          800: "#122847",
          700: "#1B3963",
          600: "#264B7F",
          100: "#E8EEF7",
          50: "#F4F7FB",
        },
        gold: {
          200: "#FAEAB8",
          300: "#F3D98B",
          400: "#E2BE5B",
          500: "#D4AF37",
          600: "#B58E24",
          100: "#FCF6E3",
          50: "#FEFBF2",
        },
      },
      fontFamily: {
        cairo: ['"Cairo"', "system-ui", "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "sans-serif"],
      },
      boxShadow: {
        luxury: "0 18px 42px -12px rgba(7, 18, 33, 0.22)",
        goldGlow: "0 10px 28px -6px rgba(212, 175, 55, 0.35)",
        ctaGlow: "0 12px 28px -4px rgba(22, 163, 74, 0.42)",
      },
    },
  },
  plugins: [],
};

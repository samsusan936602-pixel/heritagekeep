/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./config/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        walnut: "#3D2B1F",
        gold: "#B8860B",
        paper: "#F5F0E8",
        parchment: "#EBE3D5",
        espresso: "#2A1F17",
        "warm-gray": "#7A6B5D",
        sage: "#5B7553",
        brick: "#9C3D2E",
        mahogany: "#2A1A12",
      },
      fontFamily: {
        display: ["var(--font-cormorant)", "serif"],
        body: ["var(--font-manrope)", "sans-serif"],
        hand: ["var(--font-caveat)", "cursive"],
      },
      animation: {
        "slide-down": "slideDown 0.4s ease forwards",
        "scale-in": "scaleIn 0.4s ease forwards",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        slideDown: { "0%": { opacity: "0", transform: "translateY(-20px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        scaleIn: { "0%": { opacity: "0", transform: "scale(0.95)" }, "100%": { opacity: "1", transform: "scale(1)" } },
        shimmer: { "0%": { backgroundPosition: "-1000px 0" }, "100%": { backgroundPosition: "1000px 0" } },
      },
    },
  },
  plugins: [],
};

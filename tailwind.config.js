/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require("nativewind/preset")],
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#10151A",
        paper: "#FFF8EA",
        clay: "#D75D38",
        moss: "#7B8F3E",
        mint: "#9BD7C5",
        plum: "#68486F",
        night: "#11161D",
        moon: "#E7DFC8",
        ember: "#F39B6D"
      },
      fontFamily: {
        display: ["System"]
      }
    }
  },
  plugins: []
};

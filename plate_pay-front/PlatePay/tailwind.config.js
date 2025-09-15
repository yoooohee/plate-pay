// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"], // 경로 중요!!!!
  presets: [require("nativewind/preset")], // 이 줄이 핵심!!!!
  theme: {
    extend: {},
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0F172A",
        card: "#1E293B",
        primary: "#4A90E2",
        happy: "#22C55E",
        sad: "#3B82F6",
        angry: "#EF4444"
      }
    },
  },
  plugins: [],
}

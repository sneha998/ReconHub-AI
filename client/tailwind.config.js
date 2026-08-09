/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#030712",
          card: "#090d16",
          border: "#1e293b",
          green: "#10b981",
          cyan: "#06b6d4",
          purple: "#a855f7",
          text: "#f8fafc",
          muted: "#64748b",
        }
      },
      boxShadow: {
        cyber: "0 0 15px rgba(6, 182, 212, 0.15)",
        cyberGreen: "0 0 15px rgba(16, 185, 129, 0.15)",
      }
    },
  },
  plugins: [],
}

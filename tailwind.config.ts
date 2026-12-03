import type { Config } from "tailwindcss";

// Same palette as the book library app
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0A0A0A",
        surface: "#141414",
        surface2: "#1C1C1C",
        line: "#262626",
        ink: "#EDEDED",
        muted: "#8A8A8A",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;

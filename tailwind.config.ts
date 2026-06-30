import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#fdf3ef",
          100: "#f9e0d8",
          300: "#eeaa96",
          400: "#e49180",
          500: "#dc8066",
          600: "#da7756",
          700: "#c46444",
        },
      },
    },
  },
  safelist: [
    { pattern: /bg-brand-(50|100|300|400|500|600|700)/ },
    { pattern: /text-brand-(50|100|300|400|500|600|700)/ },
    { pattern: /border-brand-(50|100|300|400|500|600|700)/ },
    { pattern: /ring-brand-(50|100|300|400|500|600|700)/ },
    { pattern: /accent-brand-(600)/ },
    { pattern: /hover:bg-brand-(600|700)/, variants: ["hover"] },
  ],
  plugins: [],
} satisfies Config;

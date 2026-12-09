import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        espresso: {
          DEFAULT: "#4A2C2A",
          dark: "#2D1817",
          light: "#6B423F",
        },
        caramel: {
          DEFAULT: "#E06D1B",
          hover: "#C95D12",
          soft: "#FFF3E8",
        },
        cream: {
          DEFAULT: "#FAF8F5",
          card: "#FFFFFF",
          border: "#EFE8DF",
          muted: "#F3ECE3",
        },
      },
      boxShadow: {
        card: "0 4px 20px -4px rgba(74, 44, 42, 0.08)",
        floating: "0 10px 30px -5px rgba(45, 24, 23, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;

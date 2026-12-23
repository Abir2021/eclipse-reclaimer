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
        bg: "#0b0f19",
        card: "#121826",
        border: "#1e293b",
        accent: { DEFAULT: "#f59e0b", hover: "#d97706" },
        muted: "#94a3b8",
      },
    },
  },
  plugins: [],
};
export default config;

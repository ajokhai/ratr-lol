import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/app/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b0d10",
        panel: "#14171c",
        line: "#242830",
        accent: "#ff5c38",
        gold: "#f0b429",
      },
    },
  },
  plugins: [],
};
export default config;

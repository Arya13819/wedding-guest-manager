import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: { DEFAULT: "#FBF8F2", deep: "#F4EFE4" },
        ink: { DEFAULT: "#141210", soft: "#4A4640", mute: "#8A857B" },
        line: { DEFAULT: "#E7E1D4", strong: "#D6CEBC" },
        gold: { DEFAULT: "#B39555", dark: "#8F7438", soft: "#EFE6D0", wash: "#F8F3E6" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      boxShadow: { card: "0 1px 0 rgba(20,18,16,0.03), 0 8px 24px -16px rgba(20,18,16,0.12)" },
      borderRadius: { xl2: "1.25rem" },
    },
  },
  plugins: [],
};
export default config;

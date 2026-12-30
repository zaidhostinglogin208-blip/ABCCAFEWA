import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FAF3E7",
        paper: "#F6EDD8",
        parchment: "#EFE3CC",
        beige: "#E3D2B4",
        sand: "#D8C09A",
        clay: "#B4552D",
        terra: "#9C4A2F",
        mitti: "#7A4A2B",
        bark: "#5C3A26",
        coffee: "#33241A",
        espresso: "#241811",
        muted: "#7D6A57",
        line: "#DCC7A5",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Fraunces", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Manrope", "system-ui", "sans-serif"],
      },
      boxShadow: {
        book: "0 40px 80px -32px rgba(36,24,17,0.55), 0 12px 28px -12px rgba(36,24,17,0.35)",
        lift: "0 18px 40px -22px rgba(36,24,17,0.5)",
      },
    },
  },
  plugins: [],
};
export default config;

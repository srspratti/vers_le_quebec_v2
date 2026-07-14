import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bleu: { DEFAULT: "#123F73", deep: "#0C2C52", soft: "#2C5C99" },
        neige: "#F4F7FA",
        givre: "#C9D8E8",
        encre: "#14202E",
        erable: { DEFAULT: "#B4691E", soft: "#E8D3B8", deep: "#8C4E12" },
        sapin: "#1E4D3B"
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Figtree", "system-ui", "sans-serif"],
        ipa: ["'IBM Plex Mono'", "monospace"]
      }
    }
  },
  plugins: []
};
export default config;

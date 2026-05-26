import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        "dragon-fire": "#FA4616",
        midnight: "#141212",
        snow: "#FCF6F5",
        lemon: "#DBF505",
        "midnight-2": "#1C1A1A",
        "midnight-3": "#2A2727",
        "snow-dim": "#A8A1A0",
        "snow-dimmer": "#6B6463"
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"]
      },
      letterSpacing: {
        tight: "-0.02em"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(250,70,22,0.28), 0 18px 60px rgba(0,0,0,0.35)"
      }
    }
  },
  plugins: []
};

export default config;

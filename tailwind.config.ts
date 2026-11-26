import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#070707",
          surface: "#111111",
          elevated: "#1B1B1B",
        },
        primary: {
          DEFAULT: "#E63946",
          glow: "rgba(230, 57, 70, 0.4)",
        },
        secondary: {
          DEFAULT: "#4CC9F0",
          glow: "rgba(76, 201, 240, 0.4)",
        },
        muted: "#B5B5B5",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        heading: ["var(--font-space-grotesk)", "sans-serif"],
        clash: ["var(--font-clash)", "var(--font-space-grotesk)", "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "scroll-bounce": "scroll-bounce 2s infinite",
        "glow-pulse": "glow-pulse 3s infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "scroll-bounce": {
          "0%, 20%, 50%, 80%, 100%": { transform: "translateY(0)" },
          "40%": { transform: "translateY(6px)" },
          "60%": { transform: "translateY(3px)" },
        },
        "glow-pulse": {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.05)" },
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "cinematic-overlay": "linear-gradient(to top, #070707 0%, rgba(7, 7, 7, 0.7) 50%, rgba(7, 7, 7, 0.3) 100%)",
      },
    },
  },
  plugins: [],
};
export default config;

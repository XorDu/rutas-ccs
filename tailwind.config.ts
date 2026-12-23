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
        ink: "#17211b",
        paper: "#f7f4ec",
        leaf: {
          50: "#edf8f0",
          100: "#d5efdc",
          500: "#2d7a4f",
          600: "#246341",
          700: "#1d5035",
          900: "#103020",
        },
        sun: {
          100: "#fff2c7",
          300: "#ffd45e",
          500: "#f5a623",
          600: "#d98613",
        },
        route: {
          metro: "#dc3b32",
          metrobus: "#e8801a",
          camioneta: "#2f8a57",
          suburbana: "#2673b8",
          walk: "#6f7b74",
        },
      },
      boxShadow: {
        card: "0 18px 45px -28px rgba(23, 33, 27, 0.35)",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      keyframes: {
        pulseRing: {
          "0%": { transform: "scale(0.7)", opacity: "0.8" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
      },
      animation: {
        "pulse-ring": "pulseRing 1.8s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

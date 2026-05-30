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
        // Single signature accent — warm terracotta "clay". We override
        // Tailwind's `teal` scale so every existing `teal-*` usage across the
        // app instantly adopts the unified warm palette (no per-file churn).
        teal: {
          50: "#FAF1EB",
          100: "#F3DFD2",
          200: "#E7C0AB",
          300: "#D89E80",
          400: "#CC8160",
          500: "#C16A48",
          600: "#AE5736",
          700: "#8F4530",
          800: "#723829",
          900: "#5C2E22",
        },
        clay: {
          50: "#FAF1EB",
          100: "#F3DFD2",
          200: "#E7C0AB",
          300: "#D89E80",
          400: "#CC8160",
          500: "#C16A48",
          600: "#AE5736",
          700: "#8F4530",
          800: "#723829",
          900: "#5C2E22",
        },
        brand: {
          ink: "#2A2620",
          slate: "#534B40",
          muted: "#7A7064",
          paper: "#F6F1E7",
          cream: "#FBF7EF",
          border: "#E7DFD0",
          clay: "#C16A48",
          "clay-dark": "#8F4530",
          "clay-light": "#F3DFD2",
          sand: "#EFE7D7",
          surface: "#FFFDF9",
          dark: "#241F1A",
          darker: "#1A1611",
          card: "#FFFDF9",
        },
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        mono: ["ui-monospace", "monospace"],
      },
      boxShadow: {
        soft: "0 8px 40px -12px rgba(80, 50, 30, 0.18)",
        card: "0 1px 3px rgba(80, 50, 30, 0.05), 0 12px 32px -12px rgba(80, 50, 30, 0.14)",
        glow: "0 0 0 1px rgba(193,106,72,0.22), 0 16px 48px -10px rgba(193,106,72,0.4)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both",
        float: "float 7s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "#07060F",
        surface: "#0C0A1A",
        elevated: "#110F24",
        card: "#15122E",
        "card-hover": "#1B1838",
        border: "rgba(139,92,246,0.10)",
        "border-strong": "rgba(139,92,246,0.20)",
        gold: {
          DEFAULT: "#8B5CF6",
          light: "#A78BFA",
          dark: "#7C3AED",
        },
        champagne: {
          DEFAULT: "#C9A96E",
          light: "#E2C99E",
          dark: "#A8863D",
        },
        violet: {
          DEFAULT: "#7C3AED",
          light: "#8B5CF6",
          dark: "#5B21B6",
        },
        text: {
          primary: "#F5F3FF",
          secondary: "#6B688C",
          muted: "#3B3858",
        },
      },
      fontFamily: {
        display: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["Cormorant Garamond", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-gold": "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 50%, #A78BFA 100%)",
        "gradient-void": "linear-gradient(180deg, #07060F 0%, #0C0A1A 100%)",
        "gradient-card": "linear-gradient(145deg, rgba(139,92,246,0.06) 0%, rgba(139,92,246,0.01) 100%)",
        "glass": "linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(139,92,246,0.25)",
        "gold-strong": "0 4px 20px rgba(139,92,246,0.20)",
        card: "0 1px 3px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.03)",
        glow: "0 0 32px rgba(139,92,246,0.12)",
        "glow-light": "0 2px 12px rgba(139,92,246,0.08)",
        champagne: "0 4px 16px rgba(201,169,110,0.15)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-in-right": "slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        shimmer: "shimmer 2s infinite",
        float: "float 4s ease-in-out infinite",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 3s linear infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      backdropBlur: { xs: "2px" },
    },
  },
  plugins: [],
};

export default config;

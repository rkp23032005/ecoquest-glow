import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        heading: ['"Outfit"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          glow: "hsl(var(--primary-glow))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
          glow: "hsl(var(--secondary-glow))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          glow: "hsl(var(--accent-glow))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        eco: {
          forest: {
            DEFAULT: "#0f3d2e",
            deep: "#072419",
            light: "#1b5a45",
          },
          leaf: {
            DEFAULT: "#16a34a",
            bright: "#22c55e",
            soft: "#86efac",
          },
          mint: {
            DEFAULT: "#a7f3d0",
            soft: "#d1fae5",
            pale: "#ecfdf5",
          },
          sand: {
            DEFAULT: "#faf8f5",
            warm: "#f4f0e8",
            muted: "#e8e2d5",
          },
          glow: {
            DEFAULT: "#84cc16",
            lime: "#a3e635",
            bright: "#bef264",
            electric: "#ccff00",
          },
        },
      },
      boxShadow: {
        glow: "0 0 25px -5px hsl(var(--accent) / 0.5)",
        "glow-lg": "0 0 35px -5px hsl(var(--accent) / 0.65)",
        "glow-leaf": "0 0 25px -5px hsl(var(--primary) / 0.5)",
        subtle: "0 2px 10px rgba(0, 0, 0, 0.04)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "pulse-subtle": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.85" },
        },
        glow: {
          "0%, 100%": {
            boxShadow: "0 0 15px -3px hsl(var(--accent) / 0.4)",
          },
          "50%": {
            boxShadow: "0 0 25px 2px hsl(var(--accent) / 0.7)",
          },
        },
      },
      animation: {
        "pulse-subtle": "pulse-subtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        glow: "glow 2.5s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

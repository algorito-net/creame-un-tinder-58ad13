import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
        "3xl": "calc(var(--radius) + 16px)",
      },
      fontFamily: {
        sans: ["Space Grotesk", "DM Sans", "sans-serif"],
        display: ["Bricolage Grotesque", "Plus Jakarta Sans", "sans-serif"],
        body: ["Outfit", "DM Sans", "sans-serif"],
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-in-from-bottom-4": {
          from: { transform: "translateY(1rem)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        "slide-in-from-top-4": {
          from: { transform: "translateY(-1rem)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        "slide-in-from-left-4": {
          from: { transform: "translateX(-1rem)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        "slide-in-from-right-4": {
          from: { transform: "translateX(1rem)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        "swipe-left": {
          from: { transform: "translateX(0) rotate(0deg)", opacity: "1" },
          to: { transform: "translateX(-120%) rotate(-20deg)", opacity: "0" },
        },
        "swipe-right": {
          from: { transform: "translateX(0) rotate(0deg)", opacity: "1" },
          to: { transform: "translateX(120%) rotate(20deg)", opacity: "0" },
        },
        "card-enter": {
          from: { transform: "scale(0.92) translateY(12px)", opacity: "0" },
          to: { transform: "scale(1) translateY(0)", opacity: "1" },
        },
        "bounce-soft": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        "wiggle": {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        "heart-pop": {
          "0%": { transform: "scale(0)", opacity: "0" },
          "60%": { transform: "scale(1.3)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out both",
        "slide-in-from-bottom-4": "slide-in-from-bottom-4 0.5s ease-out both",
        "slide-in-from-top-4": "slide-in-from-top-4 0.5s ease-out both",
        "slide-in-from-left-4": "slide-in-from-left-4 0.4s ease-out both",
        "slide-in-from-right-4": "slide-in-from-right-4 0.4s ease-out both",
        "swipe-left": "swipe-left 0.4s ease-in forwards",
        "swipe-right": "swipe-right 0.4s ease-in forwards",
        "card-enter": "card-enter 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        "bounce-soft": "bounce-soft 2s ease-in-out infinite",
        "pulse-soft": "pulse-soft 2.5s ease-in-out infinite",
        "wiggle": "wiggle 0.6s ease-in-out infinite",
        "heart-pop": "heart-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        "spin-slow": "spin-slow 8s linear infinite",
      },
      boxShadow: {
        card: "0 4px 24px -4px hsl(var(--primary) / 0.15), 0 1px 4px -1px hsl(var(--foreground) / 0.08)",
        "card-hover": "0 12px 40px -8px hsl(var(--primary) / 0.25), 0 4px 16px -4px hsl(var(--foreground) / 0.12)",
        glow: "0 0 24px hsl(var(--primary) / 0.4)",
        "glow-accent": "0 0 24px hsl(var(--accent) / 0.4)",
        "inner-soft": "inset 0 2px 8px hsl(var(--foreground) / 0.06)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-primary": "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))",
        "gradient-card": "linear-gradient(180deg, transparent 40%, hsl(var(--background) / 0.95) 100%)",
        "gradient-hero": "linear-gradient(135deg, hsl(var(--primary) / 0.15), hsl(var(--accent) / 0.1))",
      },
      spacing: {
        "18": "4.5rem",
        "88": "22rem",
        "128": "32rem",
      },
      maxWidth: {
        "8xl": "88rem",
        "9xl": "96rem",
      },
      transitionTimingFunction: {
        "bounce-in": "cubic-bezier(0.34, 1.56, 0.64, 1)",
        "smooth-out": "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      },
      zIndex: {
        "60": "60",
        "70": "70",
        "80": "80",
        "90": "90",
        "100": "100",
      },
    },
  },
  plugins: [],
};

export default config;
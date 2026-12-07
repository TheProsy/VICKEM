/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
  ],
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
        display: ["var(--font-manrope)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-manrope)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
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
        forest: {
          50: "#f3f7f4",
          100: "#e3eee7",
          200: "#c6ddcd",
          300: "#9dc4aa",
          400: "#71a585",
          500: "#4f8668",
          600: "#3b6b52",
          700: "#2f5743",
          800: "#224735",
          900: "#173d2b",
          950: "#0c281b",
        },
        mint: {
          50: "#f3f8f1",
          100: "#eaf1e7",
          200: "#d8e7d2",
          300: "#bcd5b3",
          400: "#9bc08e",
        },
        cream: {
          50: "#fbf9f3",
          100: "#f5f1e7",
          200: "#ece4d2",
          300: "#e0d3b6",
          400: "#d1bd92",
          500: "#c0a76f",
          600: "#ab8f57",
          700: "#8c7345",
          800: "#725d3b",
          900: "#5f4e34",
        },
        leaf: {
          300: "#c5d6b4",
          400: "#a3bd8b",
          500: "#8aa96d",
          600: "#6d8d53",
          700: "#566f41",
          800: "#465a37",
        },
        harvest: {
          50: "#fbf6ea",
          100: "#f6ead0",
          200: "#eed3a0",
          300: "#e5bc70",
          400: "#ddac52",
          500: "#d9a441",
          600: "#b8872f",
          700: "#956c26",
          800: "#795821",
        },
        charcoal: {
          700: "#3b463f",
          800: "#303a33",
          900: "#26332b",
          950: "#18211b",
        },
        success: {
          500: "#22a06b",
          600: "#1b8558",
        },
        danger: {
          500: "#d64545",
          600: "#b53535",
        },
      },
      borderRadius: {
        lg: "var(--radius-lg)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--accordion-height)" },
        },
        "accordion-up": {
          from: { height: "var(--accordion-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}

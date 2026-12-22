/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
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
      colors: {
        border: "hsl(var(--border, 53.33333 52.94118% 80%))",
        input: "hsl(var(--input, 53.33333 52.94118% 80%))",
        ring: "hsl(var(--ring, 113.82353 45.33333% 29.41176%))",
        background: "hsl(var(--background, 0 0% 100%))",
        foreground: "hsl(var(--foreground, 120.85714 72.91667% 18.82353%))",
        primary: {
          DEFAULT: "hsl(var(--primary, 113.82353 45.33333% 29.41176%))",
          foreground: "hsl(var(--primary-foreground, 48 78.94737% 92.54902%))",
          emerald: "#306D29",
          forest: "#0D530E",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary, 53.33333 52.94118% 80%))",
          foreground: "hsl(var(--secondary-foreground, 120.85714 72.91667% 18.82353%))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive, 0 84.2% 60.2%))",
          foreground: "hsl(var(--destructive-foreground, 0 0% 98%))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted, 53.33333 52.94118% 80%))",
          foreground: "hsl(var(--muted-foreground, 113.82353 45.33333% 29.41176%))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent, 53.33333 52.94118% 80%))",
          foreground: "hsl(var(--accent-foreground, 120.85714 72.91667% 18.82353%))",
          lime: "#306D29",
        },
        popover: {
          DEFAULT: "hsl(var(--popover, 0 0% 100%))",
          foreground: "hsl(var(--popover-foreground, 120.85714 72.91667% 18.82353%))",
        },
        card: {
          DEFAULT: "hsl(var(--card, 0 0% 100%))",
          foreground: "hsl(var(--card-foreground, 120.85714 72.91667% 18.82353%))",
        },
        nature: {
          bg: "#FFFFFF",
          cream: "#E7E1B1",
          botanical: "#E7E1B1",
          forest: {
            DEFAULT: "#0D530E",
            dark: "#0D530E",
            light: "#306D29",
            subtle: "#E7E1B1",
          },
          emerald: {
            DEFAULT: "#306D29",
            dark: "#0D530E",
            light: "#306D29",
            subtle: "#E7E1B1",
          },
          lime: {
            DEFAULT: "#306D29",
            dark: "#0D530E",
            light: "#306D29",
            subtle: "#E7E1B1",
          },
          amber: {
            DEFAULT: "#F59E0B",
            subtle: "#FEF3C7",
          },
          sky: {
            DEFAULT: "#0284C7",
            subtle: "#E0F2FE",
          },
          terra: {
            DEFAULT: "#C26747",
            subtle: "#FCECE6",
          },
        },
      },
      borderRadius: {
        lg: "var(--radius, 1rem)",
        md: "calc(var(--radius, 1rem) - 2px)",
        sm: "calc(var(--radius, 1rem) - 4px)",
        nature: "1rem",
        "nature-lg": "1.5rem",
      },
      fontFamily: {
        sans: ["Manrope", "system-ui", "sans-serif"],
      },
      boxShadow: {
        subtle: "0 4px 20px -2px rgba(13, 83, 14, 0.05)",
        card: "0 12px 32px -10px rgba(13, 83, 14, 0.06), 0 2px 6px rgba(13, 83, 14, 0.02)",
        "card-hover":
          "0 20px 40px -12px rgba(13, 83, 14, 0.12), 0 4px 12px rgba(13, 83, 14, 0.04)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [],
};

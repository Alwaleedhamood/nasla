import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette derived from the "نصلة" identity: deep navy + gold
        navy: {
          DEFAULT: "#0B1B33",
          50: "#eef2f8",
          100: "#d4ddec",
          200: "#a9bbd9",
          300: "#7e93b8",
          400: "#56709b",
          500: "#34507e",
          600: "#1f3a63",
          700: "#13294d",
          800: "#0e2140",
          900: "#0B1B33",
          950: "#06101f",
        },
        // اللون المميّز للهوية: أخضر زمردي فاخر (يُستخدم عبر أسماء gold-*)
        gold: {
          DEFAULT: "#059669",
          light: "#34D399",
          dark: "#047857",
        },
        ink: "#0a0f1a",
      },
      fontFamily: {
        sans: ["Tajawal", "system-ui", "sans-serif"],
        display: ["Amiri", "serif"],
      },
      boxShadow: {
        luxe: "0 10px 40px -12px rgba(11, 27, 51, 0.18)",
        gold: "0 10px 26px -10px rgba(5, 150, 105, 0.45)",
        card: "0 1px 2px rgba(11,27,51,0.04), 0 8px 24px -16px rgba(11,27,51,0.18)",
      },
      backgroundImage: {
        "hero-radial":
          "radial-gradient(ellipse at top, rgba(16,185,129,0.14), transparent 60%)",
      },
    },
  },
  plugins: [],
};

export default config;

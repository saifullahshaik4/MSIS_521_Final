import type { Config } from "tailwindcss";

// In Tailwind v4, custom theme values are defined via @theme in globals.css.
// This file is kept for compatibility; the primary config lives in app/globals.css.
const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
};

export default config;

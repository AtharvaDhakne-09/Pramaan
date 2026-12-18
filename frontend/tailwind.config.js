/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        acidLime: '#9bcaff',
        acidLimeHover: '#c6e0ff',
        darkCarbon: '#080d17',
        darkBg: '#080d17',
        darkCard: '#101827',
        darkCardHover: '#152238',
        darkBorder: '#26354a',
        darkBorderLight: '#3b506d',
        emeraldGlow: '#9fe8f2',
        brand: {
          50: '#f1f8ff',
          100: '#dcecff',
          400: '#9bcaff',
          500: '#78b4f5',
          600: '#528fd6',
          700: '#3d6fae',
          900: '#1b3657',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'IBM Plex Mono', 'monospace'],
      },
      animation: {
        marquee: 'marquee 25s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}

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
        acidLime: '#d2ff00',
        acidLimeHover: '#bbf000',
        darkCarbon: '#0a0d03',
        darkBg: '#0a0d03',
        darkCard: '#121706',
        darkCardHover: '#181f08',
        darkBorder: '#232d0c',
        darkBorderLight: '#324012',
        emeraldGlow: '#d2ff00',
        brand: {
          50: '#f7ffe0',
          100: '#edffb3',
          400: '#d2ff00',
          500: '#b8e600',
          600: '#99cc00',
          700: '#7aa300',
          900: '#3d5200',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Mona Sans', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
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

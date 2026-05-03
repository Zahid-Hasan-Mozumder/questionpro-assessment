/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1E3A8A',
          foreground: '#FFFFFF',
          light: '#3B82F6',
          dark: '#1E2D5B',
        },
        secondary: {
          DEFAULT: '#60A5FA',
          foreground: '#FFFFFF',
        },
        accent: {
          DEFAULT: '#2563EB',
          foreground: '#FFFFFF',
        },
        neutral: {
          DEFAULT: '#94A3B8',
          light: '#F0F4FF',
          border: '#DBEAFE',
        },
        background: '#FFFFFF',
        surface: '#F0F4FF',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      boxShadow: {
        'blue-sm': '0 2px 8px -2px rgba(30, 58, 138, 0.06)',
        'blue-md': '0 4px 16px -4px rgba(30, 58, 138, 0.1)',
        'blue-lg': '0 12px 32px -8px rgba(30, 58, 138, 0.14)',
        'blue-xl': '0 20px 48px -12px rgba(30, 58, 138, 0.18)',
      },
    },
  },
  plugins: [],
}

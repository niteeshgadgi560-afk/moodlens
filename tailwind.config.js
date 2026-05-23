/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        serif: ['DM Serif Display', 'serif'],
      },
      colors: {
        bg: '#0D0D12',
        surface: '#16161E',
        surface2: '#1E1E2A',
        border: '#2A2A3A',
        accent: '#A78BFA',
        accent2: '#34D399',
        sad: '#F87171',
        neutral: '#FCD34D',
        happy: '#34D399',
      },
    },
  },
  plugins: [],
}

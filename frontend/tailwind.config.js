/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand': '#0D9488',
        'brand-active': '#F0FDFA',
        'app-bg': '#F8FAFC',
        'text-heading': '#0F172A',
        'text-body': '#64748B',
        teal: {
          50: '#F0FDFA',
          600: '#0D9488',
          900: '#113A33',
          950: '#0a231f',
        },
        slate: {
          50: '#F8FAFC',
          500: '#64748B',
          900: '#0F172A',
        }
      }
    },
  },
  plugins: [],
}

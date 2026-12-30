/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFCFA',
          100: '#FAF8F5',
          200: '#F5EFEB',
          300: '#EFE7E0',
          400: '#E4D8CE',
        },
        rose: {
          50: '#FCF5F5',
          100: '#F8ECEC',
          200: '#F1D6D6',
          300: '#E8B4B8',
          400: '#DD9398',
          500: '#D17278',
        },
        sage: {
          50: '#F4F7F5',
          100: '#E5ECE7',
          200: '#CFDDD3',
          300: '#B0C6B7',
          400: '#8FA89B',
          500: '#6C8879',
          600: '#526A5D',
        },
        charcoal: {
          700: '#3D423F',
          800: '#2D312E',
          900: '#1C1F1D',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Outfit', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(45, 49, 46, 0.05)',
        'card': '0 10px 30px -5px rgba(45, 49, 46, 0.08)',
        'glass': '0 8px 32px 0 rgba(143, 168, 155, 0.12)',
      },
      animation: {
        'scan': 'scan 2.5s ease-in-out infinite',
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        scan: {
          '0%, 100%': { transform: 'translateY(0%)' },
          '50%': { transform: 'translateY(100%)' },
        }
      }
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette — warm luxury rose + cream + deep plum
        brand: {
          50:  '#FFF5F7',
          100: '#FFE4EA',
          200: '#FFC8D4',
          300: '#FF9FB5',
          400: '#FF6B8A',
          500: '#E8426A',   // primary rose
          600: '#C42B52',
          700: '#9E1F3F',
          800: '#7A1631',
          900: '#5C1025',
        },
        blush: {
          50:  '#FDF6F0',
          100: '#FAEADB',
          200: '#F5D1B5',
          300: '#EDB488',
          400: '#E49060',
          500: '#D4703D',
          600: '#B5582E',
          700: '#8F4224',
          800: '#6B301A',
          900: '#4A2012',
        },
        plum: {
          50:  '#F8F4FD',
          100: '#EFE6F9',
          200: '#DFC9F3',
          300: '#C7A0E9',
          400: '#A96DD8',
          500: '#8B42BE',
          600: '#6E309A',
          700: '#542278',
          800: '#3D185C',
          900: '#2A1040',
        },
        cream: '#FDF8F3',
        champagne: '#F7E7CE',
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        accent: ['var(--font-accent)', 'serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'fade-up': 'fadeUp 0.6s ease forwards',
        'fade-in': 'fadeIn 0.4s ease forwards',
        'scale-in': 'scaleIn 0.3s ease forwards',
        'slide-right': 'slideRight 0.5s ease forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(30px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        scaleIn: {
          '0%': { opacity: 0, transform: 'scale(0.9)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
        slideRight: {
          '0%': { opacity: 0, transform: 'translateX(-30px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #E8426A 0%, #8B42BE 100%)',
        'gradient-warm': 'linear-gradient(135deg, #FDF8F3 0%, #F7E7CE 100%)',
        'gradient-hero': 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.6) 100%)',
      },
      boxShadow: {
        'brand': '0 4px 30px rgba(232, 66, 106, 0.3)',
        'card': '0 8px 40px rgba(0,0,0,0.08)',
        'card-hover': '0 20px 60px rgba(0,0,0,0.15)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};

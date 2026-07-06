/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1565C1',
          hover: '#0F52A0',
          soft: '#E8F0FA',
        },
        secondary: '#6C7C93',
        tertiary: '#1D2530',
        neutral: '#F8FAFC',
        surface: '#FFFFFF',
        border: '#E5E7EB',
        muted: '#1565C133',
        error: '#D92D20',
        success: '#12A150',
        warning: '#B54708',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Titulares (Plus Jakarta Sans)
        'display': ['48px', { lineHeight: '48px', letterSpacing: '-0.03em', fontWeight: '800' }],
        'h2': ['39px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '800' }],
        'h3': ['31px', { lineHeight: '37px', fontWeight: '700' }],
        'h4': ['25px', { lineHeight: '30px', fontWeight: '600' }],
        // Cuerpo (Inter)
        'body-lg': ['20px', { lineHeight: '28px' }],
        'body-md': ['18px', { lineHeight: '26px' }],
        'body-sm': ['16px', { lineHeight: '24px' }],
        'label-lg': ['18px', { lineHeight: '24px', fontWeight: '700' }],
        'label-md': ['16px', { lineHeight: '24px', fontWeight: '700' }],
        'label-sm': ['14px', { lineHeight: '20px', fontWeight: '600' }],
      },
      spacing: {
        'xs': '6px',
        'sm': '16px',
        'md': '32px',
        'lg': '48px',
        'xl': '112px',
      },
      borderRadius: {
        'btn': '12px',
        'input': '12px',
        'card': '8px',
      },
      boxShadow: {
        'btn': '0 1px 2px rgba(21, 101, 193, 0.18)',
        'card': '0 1px 2px rgba(29, 37, 48, 0.04)',
      },
      maxWidth: {
        'reading': '72ch',
      },
    },
  },
  plugins: [],
};

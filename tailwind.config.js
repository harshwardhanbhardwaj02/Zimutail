/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--color-primary, #6366f1)',
          dark: 'var(--color-primary-dark, #7e22ce)',
        },
        blue: {
          DEFAULT: 'var(--color-blue, #2563eb)',
          hover: 'var(--color-blue-hover, #1d4ed8)',
          light: 'var(--color-blue-light, #3b82f6)',
          tint: 'var(--color-blue-tint, #dbeafe)',
        },
        orange: {
          DEFAULT: 'var(--color-orange, #f59e0b)',
          tint: 'var(--color-orange-tint, #fef3c7)',
        },
        green: {
          DEFAULT: 'var(--color-green, #16a34a)',
          tint: 'var(--color-green-tint, #dcfce7)',
        },
        purple: {
          accent: 'var(--color-purple-accent, #9333ea)',
          tint: 'var(--color-purple-tint, #f3e8ff)',
        },
        gray: {
          50: 'var(--color-gray-50, #f9fafb)',
          100: 'var(--color-gray-100, #f3f4f6)',
          200: 'var(--color-gray-200, #e5e7eb)',
          300: 'var(--color-gray-300, #d1d5db)',
          400: 'var(--color-gray-400, #9ca3af)',
          600: 'var(--color-gray-600, #4b5563)',
          700: 'var(--color-gray-700, #374151)',
          900: 'var(--color-gray-900, #111827)',
        },
        success: {
          bg: 'var(--color-success-bg, #dcfce7)',
        },
        error: {
          DEFAULT: 'var(--color-error, #ef4444)',
        },
        warning: {
          DEFAULT: 'var(--color-warning, #f59e0b)',
        },
        footer: {
          bg: 'var(--color-footer-bg, #111827)',
          heading: 'var(--color-footer-heading, #ffffff)',
          text: 'var(--color-footer-text, #9ca3af)',
          border: 'var(--color-footer-border, #374151)',
          brand: 'var(--color-footer-brand, #6366F1)',
        }
      },
      spacing: {
        2: 'var(--space-2, 8px)',
        3: 'var(--space-3, 12px)',
        4: 'var(--space-4, 16px)',
        6: 'var(--space-6, 24px)',
        '7.5': 'var(--space-7-5, 30px)',
        8: 'var(--space-8, 32px)',
        10: 'var(--space-10, 40px)',
        12: 'var(--space-12, 48px)',
        16: 'var(--space-16, 64px)',
        '16.5': 'var(--space-16-5, 66px)',
        20: 'var(--space-20, 80px)',
        30: 'var(--space-30, 120px)',
      },
      borderRadius: {
        sm: 'var(--radius-sm, 8px)',
        md: 'var(--radius-md, 12px)',
        lg: 'var(--radius-lg, 16px)',
        full: 'var(--radius-full, 9999px)',
      },
      boxShadow: {
        sm: 'var(--shadow-sm, 0px 1px 2px rgba(0, 0, 0, 0.05))',
        md: 'var(--shadow-md, 0px 4px 6px rgba(0, 0, 0, 0.1))',
        lg: 'var(--shadow-lg, 0px 25px 50px rgba(0, 0, 0, 0.25))',
      },
      fontSize: {
        xs: 'var(--text-xs, 10px)',
        sm: 'var(--text-sm, 12px)',
        base: 'var(--text-body, 14px)',
        md: 'var(--text-md, 16px)',
        lg: 'var(--text-lg, 18px)',
        nav: 'var(--text-nav, 14px)',
        'body-lg': 'var(--text-body-lg, 20px)',
        h5: 'var(--text-h5, 20px)',
        h4: 'var(--text-h4, 24px)',
        h3: 'var(--text-h3, 30px)',
        h2: 'var(--text-h2, 36px)',
        h1: 'var(--text-h1, 48px)',
        hero: 'var(--text-hero, 60px)',
      },
      fontFamily: {
        sans: ['Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

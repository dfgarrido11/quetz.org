import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'quetz-green': '#046307',
        'quetz-blue': '#2332cf',
        'quetz-red': '#b31010',
        'quetz-cream': '#F5F5F0',
        // Redesign 12/2026: paper, forest ink and one clay accent.
        paper: { DEFAULT: '#F4EFE5', deep: '#EAE2D2' },
        ink: { DEFAULT: '#10261C', soft: '#46594E', faint: '#5E6E64' },
        moss: { DEFAULT: '#2F5D3A', light: '#DCE6D3' },
        clay: { DEFAULT: '#A44D1C', dark: '#843C14', light: '#F3DCCB' },
        maize: '#E8B54A',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [animate],
};

export default config;

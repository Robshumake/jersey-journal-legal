import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'jersey-dark': '#1a1a1a',
        'jersey-gold': '#d4a574',
      },
    },
  },
  plugins: [],
}
export default config

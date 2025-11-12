/*************************
 * Tailwind Config
 *************************/
module.exports = {
  darkMode: 'class',
  content: [
    "./public/**/*.{html,js}",
    "./src/**/*.{js,ts,html,jsx,tsx}",
    "./pages/**/*.{html,js}",
    "./components/**/*.{html,js}"
  ],
  theme: {
    screens: {
      xs: "360px",   // 小手機
      sm: "480px",   // 手機
      md: "768px",   // 平板直向
      lg: "1024px",  // 平板橫向/小筆電
      xl: "1280px",  // 桌機
      '2xl': "1536px"
    },
    extend: {
      colors: {
        // 既有品牌色，保留以避免破壞現有樣式
        brand: {
          pink: "#FF67A3",
          yellow: "#FFD166",
          green: "#06D6A0",
          blue: "#118AB2",
          purple: "#A78BFA",
          orange: "#FB8500"
        },
        // 粉色主題（來自粉色首頁終極版）
        primary: { DEFAULT: "#F472B6", dark: "#EC4899", light: "#FBCFE8" },
        secondary: { DEFAULT: "#FDA4AF", dark: "#FB7185" },
        accent: { DEFAULT: "#C084FC", light: "#E9D5FF", dark: "#A855F7" },
        neutral: {
          50: "#fdf2f8", 100: "#fce7f3", 200: "#fbcfe8", 300: "#f9a8d4", 400: "#f472b6",
          500: "#ec4899", 600: "#db2777", 700: "#be185d", 800: "#9d174d", 900: "#831843"
        }
      },
      fontFamily: {
        heading: ["Poppins", "Noto Sans TC", "sans-serif"],
        body: ["Inter", "Noto Sans TC", "sans-serif"]
      },
      spacing: {
        '4.5': '1.125rem',
        '13': '3.25rem',
        '15': '3.75rem',
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '4xl': '2rem',
        'full-lg': '9999px',
      },
      boxShadow: {
        card: "0 4px 12px rgba(244, 114, 182, 0.2)",
        hover: "0 6px 18px rgba(236, 72, 153, 0.3)",
        nav: "0 2px 10px rgba(244, 114, 182, 0.15)",
        glow: "0 0 20px rgba(236, 72, 153, 0.5)",
      },
      backgroundImage: {
        'gradient-pink': 'linear-gradient(135deg, #FBCFE8 0%, #EC4899 50%, #C084FC 100%)',
        'gradient-soft': 'linear-gradient(135deg, #FFF0F6 0%, #FBCFE8 100%)',
        'gradient-dark': 'linear-gradient(135deg, #831843 0%, #EC4899 100%)',
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          sm: '1.5rem',
          lg: '2rem',
          xl: '3rem',
        },
      },
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        md: '8px',
        lg: '12px',
      },
      aspectRatio: {
        '1/1': '1 / 1',
        '16/9': '16 / 9',
        '3/4': '3 / 4',
      },
      zIndex: {
        '1': '1',
        '60': '60',
        '70': '70',
        '100': '100',
      },
      opacity: {
        85: '0.85',
      },
      animation: {
        marquee: "marquee 20s linear infinite",
        'cart-bounce': 'cart-bounce 0.5s ease-in-out',
        fadeIn: 'fadeIn 0.8s ease-in forwards',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' }
        },
        'cart-bounce': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
      transitionProperty: {
        spacing: 'margin, padding',
        colors: 'background-color, color, border-color',
      },
    }
  },
  plugins: []
};

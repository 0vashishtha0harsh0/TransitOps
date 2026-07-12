/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#06131c",
          light: "#1d4e75",
          dark: "#020b12",
        },
        surface: "#f8fbff",
        accent: "#52c7b8",
      },
      boxShadow: {
        card: "0 30px 80px rgba(15, 23, 42, 0.16)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        shimmer: "shimmer 2.8s linear infinite",
        fadeIn: "fadeIn 0.65s ease-out both",
      },
      backgroundImage: {
        hero:
          "radial-gradient(circle at top left, rgba(14, 165, 233, 0.22), transparent 30%), radial-gradient(circle at 90% 10%, rgba(16, 185, 129, 0.18), transparent 24%)",
      },
    },
  },
  plugins: [],
};

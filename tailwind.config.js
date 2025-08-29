/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary_200: "#C7EFF1",
        primary_500: "#23B4C8",
        primary_900: "#125C66",
        primary_content_bg_100: "#EAF2F6",
        primary_content_bg_400: "#A1CCDB",
        subcolor_2_500: "#FFE65F",
        content_bg_0: "#FFFFFF",
        content_bg_100: "#F7F7F7",
        content_bg_200: "#DBDBDB",
        text_color_100: "#AEB6BF",
        text_color_300: "#657280",
        text_color_500: "#343A40",
        text_color_800: "#111111",
        success_color_300: "#AEECB0",
        success_color_003: "#28FF28",
        success_color_800: "#008003",
        warn_color_300: "#FFDDDD",
        warn_color_500: "#F56060",
        warn_color_800: "#9B3131",
        rightMenu: "rgba(82, 89, 96, 0.6)",
      },
      backgroundImage: {
        home_grid_bg: "url('/bg-grid.svg')",
        subcolor_500: "linear-gradient(90deg, #64F5D2 0%, #557DFF 100%)",
        subcolor_800: "linear-gradient(90deg, #00BAD2 0%, #557EFF 100%)",
        matchCard:
          "linear-gradient(180deg, #D7E8F1 0%, rgba(215, 232, 241, 0) 100%)",
      },
      boxShadow: {
        matchCard: "inset 0px 0px 2px rgba(18, 92, 102, 0.2)",
        matchCardHaveDatas: "0px 0px 4px rgba(161, 204, 219, 0.5)",
        matchCardDrawer: "-4px 0px 15px rgba(0, 0, 0, 0.25)",
        clientTopBar: "0px 0px 2px 0px rgba(0, 0, 0, 0.25)",
        eventCard: "0px 0px 4px 0px rgba(161, 204, 219, 0.5)",
        teamSetPlayerCard: "0px 0px 4px 0px #A1CCDB80",
      },
      animation: {
        "gradient-x": "gradient-x 5s ease infinite",
      },
      keyframes: {
        "gradient-x": {
          "0%, 100%": { "background-position": "0% 50%" },
          "50%": { "background-position": "100% 50%" },
        },
      },
      backgroundSize: {
        "200%": "200%",
      },
      keyframes: {
        expand: {
          "0%": { maxHeight: "0px", opacity: 0 },
          "100%": { maxHeight: "100%", opacity: 1 },
        },
        collapse: {
          "0%": { maxHeight: "100%", opacity: 1 },
          "100%": { maxHeight: "0px", opacity: 0 },
        },
      },
      animation: {
        expand: "expand 0.5s ease-in-out forwards",
        collapse: "collapse 0.5s ease-in-out forwards",
      },
    },
  },
  plugins: [
    require("tailwind-scrollbar")({ nocompatible: true }),
    require("tailwind-scrollbar-hide"),
    require("tailwindcss-writing-mode")({
      variants: ["responsive", "hover"],
    }),
  ],
};

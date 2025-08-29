import AdminLayoutClient from "./layout-client.jsx";

export const generateMetadata = () => ({
  title: "Convensports - 康凡賽務系統3.0",
  description:
    "Convensports 康凡賽務系統是一套競賽比分直播平台暨賽務系統，完整的後台介面讓您方便管理您的競賽資料，亦可以將競賽資料自動化的推算。一般使用者皆可瀏覽自己關注的賽事和掌握比賽的資訊，快來使用看看吧！",
  authors: [{ name: "數位燈塔" }],
  openGraph: {
    title: "Convensports - 康凡賽務系統",
    url: "https://3.0.convensports.com/",
    siteName: "Convensports",
    type: "website",
    images: [
      {
        url: "https://www.convensports.com/asset/img/convensports_seo_cover.jpg",
        width: 1150,
        height: 460,
      },
    ],
  },
  icons: {
    icon: process.env.NEXT_PUBLIC_BASE_PATH + "/favicon.svg",
  },
});

export default function AdminLayout({ children }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}

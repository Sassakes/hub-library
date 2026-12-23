import "./admin.css";
import { FONTS } from "@/app/fonts";

export const metadata = {
  title: "Admin | The Hub",
  robots: { index: false, follow: false },
  icons: { icon: "/icon-32x32.png" },
};
export const viewport = { themeColor: "#07070a", colorScheme: "dark" };

export default function AdminLayout({ children }) {
  return (
    <html lang="fr" className={FONTS}>
      <body>{children}</body>
    </html>
  );
}

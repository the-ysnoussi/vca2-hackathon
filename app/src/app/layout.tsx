import type { Metadata } from "next";
import { IM_Fell_English, IM_Fell_English_SC, Inter, Red_Hat_Display } from "next/font/google";
import { Header } from "@/components/shell/Header";
import { World } from "@/components/shell/World";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const redHat = Red_Hat_Display({ variable: "--font-red-hat", subsets: ["latin"], weight: ["500", "700", "800"] });
const fellSc = IM_Fell_English_SC({ variable: "--font-fell-sc", subsets: ["latin"], weight: "400" });
const fell = IM_Fell_English({ variable: "--font-fell", subsets: ["latin"], weight: "400", style: "italic" });

export const metadata: Metadata = {
  title: "Halden & Rocher · Espace compétences",
  description: "Ton métier évolue. Ta carte aussi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} ${redHat.variable} ${fellSc.variable} ${fell.variable}`}>
      <body>
        <World />
        <Header />
        <main className="relative z-[2]">{children}</main>
      </body>
    </html>
  );
}

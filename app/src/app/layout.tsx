import type { Metadata } from "next";
import { IM_Fell_English, IM_Fell_English_SC, Instrument_Sans } from "next/font/google";
import "./globals.css";

const ui = Instrument_Sans({ variable: "--font-ui", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const fellSc = IM_Fell_English_SC({ variable: "--font-fell-sc", subsets: ["latin"], weight: "400" });
const fell = IM_Fell_English({ variable: "--font-fell", subsets: ["latin"], weight: "400", style: "italic" });

export const metadata: Metadata = {
  title: "Halden & Rocher · Espace compétences",
  description: "Ton métier évolue. Ta carte aussi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${ui.variable} ${fellSc.variable} ${fell.variable}`}>
      <body>
        {children}
      </body>
    </html>
  );
}

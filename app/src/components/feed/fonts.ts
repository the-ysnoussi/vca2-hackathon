import { Inter, IM_Fell_English_SC, Red_Hat_Display } from "next/font/google";

export const redHat = Red_Hat_Display({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--f-head",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--f-body",
  display: "swap",
});

/** Antique touch: card titles and numerals only. */
export const fell = IM_Fell_English_SC({
  subsets: ["latin"],
  weight: "400",
  variable: "--f-card",
  display: "swap",
});

export const feedFontClassName = `${redHat.variable} ${inter.variable} ${fell.variable}`;

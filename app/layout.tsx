import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Krónan? — Giskaðu vöruna!",
  description:
    "Daglegur giskaleikur — finndu Krónan vöruna út frá skuggamyndinni! Wordle-stíll fyrir matvörur.",
  openGraph: {
    title: "Krónan? — Giskaðu vöruna!",
    description:
      "Daglegur giskaleikur — finndu Krónan vöruna út frá skuggamyndinni!",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="is"
      className={`${fraunces.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-[family-name:var(--font-body)]">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rahat Café — Menu Book",
  description:
    "An interactive 3D menu book from Rahat Café — tandoori, naan and roti, and handi gravies, in warm mitti tones.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&family=Manrope:wght@400..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-cream font-sans text-coffee antialiased">{children}</body>
    </html>
  );
}

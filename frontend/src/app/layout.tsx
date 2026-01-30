import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PSG Projektstunden",
  description: "Projektstundenerfassung PSG ICT",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="min-h-screen bg-background antialiased">{children}</body>
    </html>
  );
}

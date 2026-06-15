import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Générateur d'ordonnances",
  description: "Créez des ordonnances médicales professionnelles avec prix en CFA",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}

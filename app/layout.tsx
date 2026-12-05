import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Regalos GAU",
  description: "Control de presupuesto y compras de fin de año GAU",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

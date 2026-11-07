import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "DSFAV",
  description: "Aide à la décision pour le suivi de la fistule artério-veineuse",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

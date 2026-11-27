import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { TRPCProvider } from "@/trpc/provider";
import { ToastProvider } from "@/components/Toast";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gerenciador de Tarefas",
  description:
    "Case técnico — gerenciamento de tarefas com Next.js 15 + tRPC (dados em memória).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} antialiased`}>
        <TRPCProvider>
          <ToastProvider>
            {/* Contêiner simples: o desafio não exige design elaborado. */}
            <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
          </ToastProvider>
        </TRPCProvider>
      </body>
    </html>
  );
}

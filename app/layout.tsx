import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "San Charles — Ao Vivo | Portal Oficial de Transmissão",
  description:
    "Assista em tempo real e gratuitamente às transmissões ao vivo da área de trabalho e tutoriais de San Charles.",
  keywords: ["live stream", "webrtc", "san charles", "transmissao ao vivo", "desktop stream"],
  authors: [{ name: "San Charles" }],
  openGraph: {
    title: "San Charles — Ao Vivo",
    description: "Portal oficial de transmissões ao vivo em alta definição com WebRTC.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="bg-background text-slate-100 antialiased selection:bg-primary-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "InterviewCoach AI — Multimodal Real-Time Interview Coach",
  description:
    "Human-like mock interviews powered by real-time voice, edge webcam vision, and intelligent coaching actions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-[#060714] text-slate-100 font-sans antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
        {/* Ambient Blue / Purple AI Background Glows */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 left-1/2 h-[520px] w-[780px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-blue-600/20 via-indigo-600/15 to-purple-600/20 blur-[130px]" />
          <div className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full bg-purple-700/10 blur-[120px]" />
        </div>

        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
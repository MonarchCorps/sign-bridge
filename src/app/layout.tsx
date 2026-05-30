import type { Metadata, Viewport } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SignBridge — A live bridge between sign and speech",
  description:
    "SignBridge lets Deaf and hearing people communicate, collaborate, and learn together in real time. Type and a signing avatar appears; sign to the camera and it becomes text and speech — right in your browser.",
  keywords: [
    "sign language",
    "ASL",
    "deaf",
    "hard of hearing",
    "accessibility",
    "education",
    "inclusive communication",
    "speech to sign",
    "sign to text",
  ],
  openGraph: {
    title: "SignBridge — A live bridge between sign and speech",
    description:
      "Real-time, two-way communication between Deaf and hearing people. Type to watch a signing avatar, or sign on camera to generate text and speech.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f1e7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="min-h-screen bg-brand-paper font-sans text-brand-ink antialiased">
        {children}
      </body>
    </html>
  );
}

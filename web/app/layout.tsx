import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: { default: "FitFusion — AI Virtual Try-On", template: "%s | FitFusion" },
  description: "The most advanced AI-powered virtual try-on platform. Try clothes before you buy — photorealistic renders, outfit AI, and your personal style assistant.",
  keywords: ["virtual try-on", "AI fashion", "outfit builder", "wardrobe", "style AI"],
  openGraph: {
    title: "FitFusion — AI Virtual Try-On",
    description: "Try clothes on yourself using AI — photorealistic renders in seconds.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080810",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-void text-text-primary antialiased">
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#1E1E30",
                color: "#F2F2F0",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: "12px",
                fontSize: "14px",
              },
              success: { iconTheme: { primary: "#D4AF37", secondary: "#080810" } },
              error: { iconTheme: { primary: "#EF4444", secondary: "#080810" } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}

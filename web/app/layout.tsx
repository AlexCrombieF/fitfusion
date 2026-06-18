import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: { default: "FitFusion — AI Virtual Try-On", template: "%s | FitFusion" },
  description: "Virtually try on any outfit. Build your digital wardrobe. See yourself in any look before you buy or wear it.",
  keywords: ["virtual try-on", "AI fashion", "outfit builder", "wardrobe", "style AI", "fashion app"],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "FitFusion",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    title: "FitFusion — AI Virtual Try-On",
    description: "Virtually try on any outfit. Your wardrobe, elevated.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#7C3AED",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-void text-text-primary antialiased">
        <Providers>
          {children}
          <Toaster
            position="top-center"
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

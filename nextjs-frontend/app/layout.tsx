import "./globals.css";
import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { getUiSettings } from "@/lib/ui/loadSettings";
import { getSiteIdentity } from "@/lib/ui/loadSiteIdentity";
import { uiSettingsToCssVars } from "@/lib/ui/settings";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const identity = await getSiteIdentity();
  return {
    title: identity.siteName || "Ko Myo Video",
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {

  const ui = await getUiSettings();
  const cssVars = uiSettingsToCssVars(ui) as CSSProperties;

  return (
    <html
      lang="en"
      className={jakarta.variable}
      data-theme={ui.theme}
      data-layout={ui.layoutStyle}
      data-nav={ui.navStyle}
      style={cssVars}
    >
      <body className={`${jakarta.className} font-sans`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

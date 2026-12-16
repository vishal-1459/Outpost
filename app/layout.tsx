import type { Metadata , Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "radix-ui/tooltip";
import { Toaster } from "sonner";
import AppShell from "@/components/AppShell";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/ui/themes";
import { UpgradeDialogeProvider } from "@/components/UpgradeDialoge";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
const bricolage = Bricolage_Grotesque({
  variable: "--font-display", 
  subsets: ["latin" ] , 
  axes: ["opsz"]
});
export const metadata: Metadata = {
  title: "Outpost",
  description: "An Ai agent that writes alongside you and your team , live ",
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider
    appearance={{
      theme : dark , 
      variables : {colorPrimary: "#f5913d", // hex equivalent of oklch(0.74 0.16 55)
          colorPrimaryForeground: "#000000",}
    }}
    >
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased
     ${bricolage.variable}`}
     
     
    >
      <body className="min-h-full flex flex-col">
        <TooltipProvider>
          <UpgradeDialogeProvider>
        <AppShell>
        {children}
        </AppShell>
        </UpgradeDialogeProvider>
        </TooltipProvider>
        <Toaster richColors />
        </body>
    </html>
    </ClerkProvider>
  );
}

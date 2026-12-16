import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

import { RetroAudioProvider } from "@/components/retro-audio";
import { PlayerProvider } from "@/lib/player-context";
import { GlobalHUD } from "@/components/arcade/GlobalHUD";
import { WelcomeAvatarModal } from "@/components/arcade/WelcomeAvatarModal";
import { PlayerProfileModal } from "@/components/arcade/PlayerProfileModal";
import { AchievementToast } from "@/components/arcade/AchievementToast";
import { KonamiListener } from "@/components/arcade/KonamiListener";
import { ArcadeAtmosphere } from "@/components/arcade/ArcadeAtmosphere";

export const viewport: Viewport = {
  themeColor: "#05020c",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "D³ FEST 2026 | ARCADEVERSE — IIIT Bhubaneswar",
  description:
    "D³ Fest '26 (Dream. Dare. Develop.) — East India's Biggest Techfest at IIIT Bhubaneswar. Enter the interactive retro Arcadeverse.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full dark">
      <body className="min-h-full flex flex-col bg-[#05020c] text-white selection:bg-[#ff7bf5] selection:text-white antialiased overflow-x-hidden">
        <RetroAudioProvider>
          <PlayerProvider>
            <ArcadeAtmosphere />
            <GlobalHUD />
            <main className="flex-1 w-full relative">{children}</main>
            <WelcomeAvatarModal />
            <PlayerProfileModal />
            <AchievementToast />
            <KonamiListener />
          </PlayerProvider>
        </RetroAudioProvider>
        <Analytics />
      </body>
    </html>
  );
}

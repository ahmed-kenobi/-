import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Waves } from "../components/Waves";
import { Providers } from "../components/Providers";

export const metadata: Metadata = {
  title: { default: "SECURY | الأمن السيبراني بوضوح", template: "%s | SECURY" },
  description: "See your security risks, decide what to fix first and track each fix in SECURY.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

// Applies the saved language and font before first paint so nothing flickers.
const initLang = `try{var l=localStorage.getItem("securey_lang");if(l==="en"){document.documentElement.lang="en";document.documentElement.dir="ltr"}document.documentElement.dataset.theme=localStorage.getItem("securey_theme")==="light"?"light":"dark";if(localStorage.getItem("securey_font")==="system"){document.documentElement.dataset.font="system"}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initLang }} />
      </head>
      <body>
        <Waves />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

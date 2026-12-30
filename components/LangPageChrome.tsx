"use client";

import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { grypsCopyright } from "@/lib/gryps-copyright";
import { useLang } from "@/lib/use-lang";

/** Header and footer that follow the stored EN/FI choice on server-rendered pages. */
export function LangPageChrome({
  children,
  secondaryLink,
}: {
  children: ReactNode;
  secondaryLink?: { href: string; en: string; fi: string };
}) {
  const [lang, setLang] = useLang();
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--bg)" }}>
      <Header lang={lang} onLangChange={setLang} ctaHref="/#advisor" useIaNav />
      {children}
      <Footer
        lang={lang}
        footerRights={grypsCopyright(lang)}
        secondaryLink={
          secondaryLink
            ? {
                href: secondaryLink.href,
                label: lang === "fi" ? secondaryLink.fi : secondaryLink.en,
              }
            : undefined
        }
      />
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Languages, Menu, SunMoon, Type, X } from "lucide-react";
import { Logo } from "./Logo";
import { Btn } from "./ui";
import { useLang } from "../lib/lang";
import { useSession } from "../lib/hooks";

export function homeFor(ws: string | undefined): string {
  return ws === "admin" ? "/admin/" : ws === "developer" ? "/dev/" : "/app/";
}

function FontSwitch() {
  const { tx } = useLang();
  const toggle = () => {
    const el = document.documentElement;
    const next = el.dataset.font === "system" ? "report" : "system";
    el.dataset.font = next;
    try {
      localStorage.setItem("securey_font", next);
    } catch {}
  };
  const label = tx("تغيير الخط", "Change font");
  return (
    <button className="btn ghost lang-btn" onClick={toggle} aria-label={label} title={label}>
      <Type size={18} aria-hidden="true" />
      <span className="font-label">{tx("الخط", "Font")}</span>
    </button>
  );
}

function ThemeSwitch() {
  const { tx } = useLang();
  const toggle = () => {
    const el = document.documentElement;
    const next = el.dataset.theme === "light" ? "dark" : "light";
    el.dataset.theme = next;
    try {
      localStorage.setItem("securey_theme", next);
    } catch {}
  };
  const label = tx("الوضع الفاتح أو الداكن", "Light or dark mode");
  return (
    <button className="btn ghost icon-btn" onClick={toggle} aria-label={label} title={label}>
      <SunMoon size={18} aria-hidden="true" />
    </button>
  );
}

export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <>
      <ThemeSwitch />
      <FontSwitch />
      <button className="btn ghost lang-btn" onClick={() => setLang(lang === "ar" ? "en" : "ar")} aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}>
        <Languages size={18} aria-hidden="true" />
        <span lang={lang === "ar" ? "en" : "ar"}>{lang === "ar" ? "English" : "العربية"}</span>
      </button>
    </>
  );
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { tx } = useLang();
  const path = usePathname();
  const { session } = useSession();
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/", label: tx("الرئيسية", "Home") },
    { href: "/companies/", label: tx("للشركات", "Companies") },
    { href: "/developers/", label: tx("للمطورين", "Developers") },
    { href: "/services/", label: tx("الخدمات", "Services") },
    { href: "/trust/", label: tx("الثقة والشفافية", "Trust") },
    { href: "/contact/", label: tx("تواصل معنا", "Contact") },
  ];
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const authed = session?.mfaPassed && session.onboarded;
  return (
    <>
      <a className="skip" href="#main">{tx("تخطي إلى المحتوى", "Skip to content")}</a>
      <header className="pub-head">
        <div className="container">
          <Link href="/" className="logo" aria-label="SECURY"><Logo /></Link>
          <nav className="nav" aria-label={tx("التنقل الرئيسي", "Main navigation")}>
            {links.map((l) => <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}>{l.label}</Link>)}
          </nav>
          <div className="head-tools">
            <LangSwitch />
            {authed ? (
              <Btn href={homeFor(session?.workspace)} size="sm">{tx("مساحة العمل", "Workspace")}</Btn>
            ) : (
              <>
                <Btn href="/login/" variant="line" size="sm">{tx("دخول", "Sign in")}</Btn>
                <Btn href="/register/" size="sm">{tx("ابدأ الآن", "Get started")}</Btn>
              </>
            )}
            <button className="btn ghost icon-btn burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={tx("القائمة", "Menu")}>
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="mobile-nav" aria-label={tx("قائمة الجوال", "Mobile menu")}>
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>)}
          </nav>
        )}
      </header>
      <main id="main">{children}</main>
      <footer className="site">
        <div className="container">
          <div className="grid g3">
            <div>
              <Logo light />
              <p style={{ marginTop: 12 }}>{tx("نفحص موقعك وتطبيقك، ونتابع إصلاح الثغرات.", "We test your website and app and follow the fixes.")}</p>
            </div>
            <div>
              <h4>{tx("المنصة", "Platform")}</h4>
              <ul>{links.slice(1).map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
            </div>
            <div>
              <h4>{tx("ابدأ", "Start")}</h4>
              <ul>
                <li><Link href="/services/">{tx("اعرض الخدمات", "View services")}</Link></li>
                <li><Link href="/contact/">{tx("اطلب استشارة", "Request a consultation")}</Link></li>
                <li><Link href="/register/">{tx("إنشاء حساب", "Create an account")}</Link></li>
              </ul>
            </div>
          </div>
          <p className="fine">
            {tx(
              "هذا نموذج أولي. البيانات والأسعار وعمليات الدفع المعروضة تجريبية فقط. SECURY لا تقدم ضمانًا للحماية ولا شهادات اعتماد ولا مراقبة على مدار الساعة.",
              "This is a prototype. Data, prices and payments shown are for demonstration only. SECURY does not offer a guarantee of protection, certifications, or 24/7 monitoring.",
            )}
          </p>
        </div>
      </footer>
    </>
  );
}

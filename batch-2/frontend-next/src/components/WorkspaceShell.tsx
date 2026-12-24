"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity, BarChart3, Bell, Building2, ChevronDown, ClipboardList, CreditCard, FileCheck2, FileText, FolderKanban,
  GitPullRequest, LayoutDashboard, ListChecks, LogOut, Menu, PanelLeftClose, PanelLeftOpen, RefreshCw, Receipt, ScrollText,
  Server, Settings, ShieldAlert, Users, Lock, RotateCcw, Check, Trophy, CalendarDays, MessageSquare, StickyNote, Inbox, PenSquare, LifeBuoy,
} from "lucide-react";
import { Logo } from "./Logo";
import { LangSwitch, homeFor } from "./PublicShell";
import { Avatar } from "./team";
import { Btn, Card, DemoBanner, Loading, QuoteBadge } from "./ui";
import { api } from "../api/client";
import { serviceBySlug } from "../lib/data/services";
import { useApi, useSession } from "../lib/hooks";
import { useLang } from "../lib/lang";
import type { Workspace } from "../lib/types";

interface NavItem {
  href: string;
  ar: string;
  en: string;
  icon: React.ReactNode;
  open?: boolean; // reachable even before a service is active
}

const I = 20;
const NAV: Record<Workspace, NavItem[]> = {
  company: [
    { href: "/app/", ar: "نظرة عامة", en: "Overview", icon: <LayoutDashboard size={I} />, open: true },
    { href: "/app/team/", ar: "الفريق والترتيب", en: "Team and ranking", icon: <Trophy size={I} /> },
    { href: "/app/meetings/", ar: "الاجتماعات", en: "Meetings", icon: <CalendarDays size={I} />, open: true },
    { href: "/app/chat/", ar: "الدردشة", en: "Chat", icon: <MessageSquare size={I} />, open: true },
    { href: "/app/notes/", ar: "الملاحظات", en: "Notes", icon: <StickyNote size={I} />, open: true },
    { href: "/app/tickets/", ar: "تذاكر المدير", en: "Owner tickets", icon: <Inbox size={I} />, open: true },
    { href: "/app/projects/", ar: "المشاريع", en: "Projects", icon: <FolderKanban size={I} /> },
    { href: "/app/assets/", ar: "الأصول", en: "Assets", icon: <Server size={I} /> },
    { href: "/app/risks/", ar: "المخاطر والنتائج", en: "Risks & Findings", icon: <ShieldAlert size={I} /> },
    { href: "/app/risk-analysis/", ar: "تحليل المخاطر", en: "Risk Analysis", icon: <BarChart3 size={I} /> },
    { href: "/app/tasks/", ar: "المهام", en: "Tasks", icon: <ListChecks size={I} /> },
    { href: "/app/evidence/", ar: "الأدلة", en: "Evidence", icon: <FileCheck2 size={I} /> },
    { href: "/app/reports/", ar: "التقارير", en: "Reports", icon: <FileText size={I} /> },
    { href: "/app/billing/", ar: "الفوترة", en: "Billing", icon: <CreditCard size={I} />, open: true },
    { href: "/app/members/", ar: "الأعضاء", en: "Members", icon: <Users size={I} /> },
    { href: "/app/notifications/", ar: "الإشعارات", en: "Notifications", icon: <Bell size={I} />, open: true },
    { href: "/app/settings/", ar: "الملف والإعدادات", en: "Profile and settings", icon: <Settings size={I} />, open: true },
  ],
  developer: [
    { href: "/dev/", ar: "نظرة عامة", en: "Overview", icon: <LayoutDashboard size={I} />, open: true },
    { href: "/dev/projects/", ar: "المشاريع", en: "Projects", icon: <FolderKanban size={I} /> },
    { href: "/dev/review-intake/", ar: "طلب مراجعة", en: "Review request", icon: <ClipboardList size={I} />, open: true },
    { href: "/dev/findings/", ar: "النتائج", en: "Findings", icon: <ShieldAlert size={I} /> },
    { href: "/dev/evidence/", ar: "الأدلة وإعادة الاختبار", en: "Evidence and retest", icon: <RefreshCw size={I} /> },
    { href: "/dev/change-review/", ar: "مراجعة التغييرات", en: "Change review", icon: <GitPullRequest size={I} /> },
    { href: "/dev/notifications/", ar: "الإشعارات", en: "Notifications", icon: <Bell size={I} />, open: true },
    { href: "/dev/settings/", ar: "الملف والإعدادات", en: "Profile and settings", icon: <Settings size={I} />, open: true },
  ],
  admin: [
    { href: "/admin/", ar: "نظرة عامة", en: "Admin overview", icon: <LayoutDashboard size={I} /> },
    { href: "/admin/accounts/", ar: "الحسابات والمنظمات", en: "Accounts and organisations", icon: <Building2 size={I} /> },
    { href: "/admin/requests/", ar: "الطلبات وعروض الأسعار", en: "Requests and quotations", icon: <ClipboardList size={I} /> },
    { href: "/admin/orders/", ar: "الطلبات والاشتراكات", en: "Orders and subscriptions", icon: <Receipt size={I} /> },
    { href: "/admin/analytics/", ar: "تحليلات المنصة", en: "Platform analytics", icon: <Activity size={I} /> },
    { href: "/admin/team/", ar: "المستخدمين والأدوار", en: "Users and roles", icon: <Users size={I} /> },
    { href: "/admin/content/", ar: "محتوى الموقع والأسعار", en: "Site content and prices", icon: <PenSquare size={I} /> },
    { href: "/admin/support/", ar: "تذاكر الزوار", en: "Visitor tickets", icon: <LifeBuoy size={I} /> },
    { href: "/admin/meetings/", ar: "الاجتماعات", en: "Meetings", icon: <CalendarDays size={I} /> },
    { href: "/admin/chat/", ar: "الدردشة", en: "Chat", icon: <MessageSquare size={I} /> },
    { href: "/admin/tickets/", ar: "تذاكر مدير الشركة", en: "Owner tickets", icon: <Inbox size={I} /> },
    { href: "/admin/settings/", ar: "الملف والإعدادات", en: "Profile and settings", icon: <Settings size={I} /> },
    { href: "/admin/audit/", ar: "سجل التدقيق", en: "Audit log", icon: <ScrollText size={I} /> },
  ],
};

function ActivationPanel() {
  const { tx, l } = useLang();
  const { session } = useSession();
  const quotes = useApi(() => api.quotes.list());
  const isNew = session?.accountState === "new";
  const steps = [
    { done: true, t: tx("تم إنشاء الحساب وإعداد المساحة", "Account created and workspace set up") },
    { done: !isNew, t: tx("اختر باقة أو خدمة وأرسل الطلب", "Choose a package or service and send the request") },
    { done: false, t: tx("راجع عرض السعر ووافق على النطاق والسعر", "Review the quotation and approve scope and price") },
    { done: false, t: tx("أكمل الشراء التجريبي", "Complete the simulated purchase") },
    { done: false, t: tx("تفعيل مساحة العمل", "Workspace activation") },
  ];
  return (
    <div className="stack">
      <Card>
        <div className="row between" style={{ alignItems: "flex-start" }}>
          <div>
            <h2 style={{ fontSize: "1.4rem" }}>
              {isNew ? tx("حسابك جديد وما فيه خدمة مفعّلة بعد", "Your account is new and has no active service yet") : tx("طلبك قيد المراجعة", "Your request is under review")}
            </h2>
            <p className="muted" style={{ maxWidth: 640 }}>
              {isNew
                ? tx("تظهر بياناتك هنا بعد ما تختار خدمة أو باقة وتكمل الشراء.", "Your data appears here after you choose a service or package and complete the purchase.")
                : tx("تتفعّل مساحة العمل بعد موافقتك على النطاق والسعر وإتمام الدفع التجريبي.", "Your workspace activates once you approve scope and price and complete the simulated payment.")}
            </p>
          </div>
          <Lock size={28} aria-hidden="true" />
        </div>
        <ol style={{ paddingInlineStart: 20 }}>
          {steps.map((s, i) => (
            <li key={i} style={{ marginBottom: 6, color: s.done ? "var(--ok)" : undefined }}>
              {s.done && <Check size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginInlineEnd: 6 }} />}
              {s.t}
            </li>
          ))}
        </ol>
        <div className="row">
          <Btn href="/services/">{tx("اعرض الخدمات", "View services")}</Btn>
          <Btn href="/#pricing" variant="line">{tx("الباقات الشهرية", "Monthly packages")}</Btn>
        </div>
      </Card>
      {quotes.data && quotes.data.length > 0 && (
        <Card>
          <h3>{tx("طلباتك", "Your requests")}</h3>
          {quotes.data.map((q) => (
            <div key={q.id} className="row between" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
              <span>{serviceBySlug(q.serviceSlug) ? l(serviceBySlug(q.serviceSlug)!.title) : q.serviceSlug} <span className="ltr muted">{q.id}</span></span>
              <span className="row"><QuoteBadge s={q.status} /><Btn href={`/account/quotes/${q.id}/`} size="sm" variant="line">{tx("فتح", "Open")}</Btn></span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

export function WorkspaceShell({ kind, children }: { kind: Workspace; children: React.ReactNode }) {
  const { tx } = useLang();
  const router = useRouter();
  const path = usePathname();
  const { session, loading } = useSession();
  const notifs = useApi(() => api.notifications.list());
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (loading) return;
    if (!session) router.replace(`/login/?next=${encodeURIComponent(path)}`);
    else if (!session.mfaPassed) router.replace("/mfa/");
    else if (!session.onboarded) router.replace("/onboarding/");
    else if (session.workspace !== kind) router.replace(homeFor(session.workspace));
  }, [loading, session, kind, path, router]);

  if (loading || !session || !session.mfaPassed || !session.onboarded || session.workspace !== kind) {
    return <div className="main"><Loading rows={4} /></div>;
  }

  const items = NAV[kind];
  const current = items.find((i) => i.href === path) ?? items.filter((i) => i.href !== items[0].href && path.startsWith(i.href))[0] ?? (path === items[0].href ? items[0] : undefined);
  const active = session.accountState === "active" || kind === "admin";
  const locked = !active && !(current?.open);
  const unread = (notifs.data ?? []).filter((n) => !n.read).length;
  const notifHref = kind === "admin" ? "/admin/" : kind === "developer" ? "/dev/notifications/" : "/app/notifications/";
  const settingsHref = kind === "admin" ? "/admin/settings/" : kind === "developer" ? "/dev/settings/" : "/app/settings/";
  const ctxLabel = kind === "admin" ? tx("إدارة المنصة", "Platform administration") : kind === "company" ? session.orgName ?? tx("منظمتي", "My organization") : tx("مساحة المطور", "Developer workspace");

  async function logout() {
    await api.auth.logout();
    router.replace("/");
  }
  async function resetDemo() {
    await api.demo.reset();
    router.replace("/login/");
  }

  return (
    <div className={`shell ${collapsed ? "collapsed" : ""}`}>
      <a className="skip" href="#content">{tx("تخطي إلى المحتوى", "Skip to content")}</a>
      <aside className={`side ${open ? "open" : ""}`} aria-label={tx("التنقل في مساحة العمل", "Workspace navigation")}>
        <div className="brand row between">
          <Link href="/" aria-label="SECURY"><Logo light /></Link>
        </div>
        <nav>
          {items.map((it) => {
            const on = it === current;
            const dim = !active && !it.open;
            return (
              <Link key={it.href} href={it.href} className={`item ${dim ? "locked" : ""}`} aria-current={on ? "page" : undefined} title={tx(it.ar, it.en)}>
                {it.icon}
                <span className="label">{tx(it.ar, it.en)}</span>
                {dim && <Lock size={14} aria-hidden="true" className="label" />}
              </Link>
            );
          })}
        </nav>
        <div className="foot">{tx("نسخة تجريبية. البيانات عينات.", "Prototype. Data is sample data.")}</div>
      </aside>
      <div className={`scrim ${open ? "open" : ""}`} onClick={() => setOpen(false)} />
      <div style={{ minWidth: 0 }}>
        <header className="topbar">
          <button className="btn ghost icon-btn drawer-btn" onClick={() => setOpen(true)} aria-label={tx("فتح القائمة", "Open menu")}><Menu size={22} /></button>
          <button className="btn ghost icon-btn collapse-btn" onClick={() => setCollapsed(!collapsed)} aria-label={tx("طي القائمة الجانبية", "Collapse sidebar")} aria-pressed={collapsed}>
            {collapsed ? <PanelLeftOpen size={20} className="flip" /> : <PanelLeftClose size={20} className="flip" />}
          </button>
          <div className="ctx">{ctxLabel}</div>
          {session.orgRole === "admin" && kind === "company" && <span className="badge accent">{tx("مدير المنظمة", "Organisation admin")}</span>}
          {session.orgRole === "member" && kind === "company" && <span className="badge">{tx("عضو", "Member")}</span>}
          <div className="grow" />
          <LangSwitch />
          {kind !== "admin" && (
            <Link href={notifHref} className="btn ghost icon-btn" aria-label={tx(`الإشعارات، ${unread} غير مقروء`, `Notifications, ${unread} unread`)} style={{ position: "relative" }}>
              <Bell size={20} />
              {unread > 0 && <span className="count" style={{ position: "absolute", top: 4, insetInlineEnd: 4 }}>{unread}</span>}
            </Link>
          )}
          <div className="menu">
            <button className="btn line sm" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-haspopup="menu">
              <Avatar name={session.name} email={session.email} /><span>{session.name}</span><ChevronDown size={16} aria-hidden="true" />
            </button>
            {menu && (
              <div className="menu-panel" role="menu" onClick={() => setMenu(false)}>
                <div style={{ padding: "8px 12px" }} className="small muted"><span className="ltr">{session.email}</span></div>
                {<Link href={settingsHref} role="menuitem"><Settings size={18} />{tx("الملف والإعدادات", "Profile and settings")}</Link>}
                <button role="menuitem" onClick={resetDemo}><RotateCcw size={18} />{tx("إعادة ضبط بيانات العرض", "Reset demo data")}</button>
                <button role="menuitem" onClick={logout}><LogOut size={18} />{tx("تسجيل الخروج", "Sign out")}</button>
              </div>
            )}
          </div>
        </header>
        <main className="main" id="content">
          {kind !== "admin" && active && <div style={{ marginBottom: 18 }}><DemoBanner /></div>}
          {locked ? (
            <>
              <h1 style={{ fontSize: "1.7rem" }}>{current ? (tx(current.ar, current.en)) : ""}</h1>
              <ActivationPanel />
            </>
          ) : kind !== "admin" && !active && current?.href === items[0].href ? (
            <>
              <h1 style={{ fontSize: "1.7rem" }}>{tx("مرحبًا", "Welcome")}, {session.name}</h1>
              <ActivationPanel />
            </>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { Inbox, X } from "lucide-react";
import { useLang } from "../lib/lang";
import { useReveal } from "../lib/hooks";
import type { FindingStatus, QuoteStatus, Severity, Verification } from "../lib/types";

/* ---------- buttons ---------- */
type BtnProps = {
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "line" | "dark" | "ghost" | "danger";
  size?: "sm";
  type?: "button" | "submit";
  disabled?: boolean;
  children: React.ReactNode;
  label?: string;
  className?: string;
};
export function Btn({ href, onClick, variant = "primary", size, type = "button", disabled, children, label, className = "" }: BtnProps) {
  const cls = `btn ${variant === "primary" ? "" : variant} ${size ?? ""} ${className}`.trim();
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={label} aria-disabled={disabled}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled} aria-label={label}>
      {children}
    </button>
  );
}

/* ---------- badges ---------- */
export function Badge({ tone = "", children }: { tone?: string; children: React.ReactNode }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
const SEV_TONE: Record<Severity, string> = { critical: "crit", high: "high", medium: "med", low: "low" };
export function SevBadge({ s }: { s: Severity }) {
  const { tx } = useLang();
  const t = { critical: tx("حرجة", "Critical"), high: tx("عالية", "High"), medium: tx("متوسطة", "Medium"), low: tx("منخفضة", "Low") };
  return <Badge tone={SEV_TONE[s]}>{t[s]}</Badge>;
}
export function FindingStatusBadge({ s }: { s: FindingStatus }) {
  const { tx } = useLang();
  const t = { open: tx("مفتوحة", "Open"), in_progress: tx("قيد المعالجة", "In progress"), resolved: tx("تمت المعالجة", "Resolved"), verified: tx("تم التحقق", "Verified") };
  const tone = { open: "amber", in_progress: "accent", resolved: "low", verified: "ok" }[s];
  return <Badge tone={tone}>{t[s]}</Badge>;
}
export function VerifBadge({ v }: { v: Verification }) {
  const { tx } = useLang();
  const t = { not_requested: tx("لم يُطلب", "Not requested"), pending: tx("بانتظار التحقق", "Pending"), passed: tx("اجتاز", "Passed"), failed: tx("لم يجتز", "Failed") };
  const tone = { not_requested: "", pending: "amber", passed: "ok", failed: "crit" }[v];
  return <Badge tone={tone}>{t[v]}</Badge>;
}
export function QuoteBadge({ s }: { s: QuoteStatus }) {
  const { tx } = useLang();
  const t = { draft: tx("مسودة", "Draft"), pending: tx("قيد المراجعة", "Pending"), negotiating: tx("تفاوض", "Negotiating"), approved: tx("موافق عليه", "Approved"), rejected: tx("مرفوض", "Rejected"), expired: tx("منتهي", "Expired") };
  const tone = { draft: "", pending: "amber", negotiating: "low", approved: "ok", rejected: "crit", expired: "" }[s];
  return <Badge tone={tone}>{t[s]}</Badge>;
}

/* ---------- layout bits ---------- */
export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p className="muted" style={{ margin: "6px 0 0" }}>{sub}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return <div className={`card ${className}`} style={style}>{children}</div>;
}

export function Notice({ tone = "", children }: { tone?: "info" | "err" | "ok" | ""; children: React.ReactNode }) {
  return <div className={`notice ${tone}`} role={tone === "err" ? "alert" : "status"}>{children}</div>;
}

export function Empty({ title, text, action, icon }: { title: string; text?: string; action?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="empty">
      <div className="ic">{icon ?? <Inbox size={26} />}</div>
      <h3>{title}</h3>
      {text && <p className="muted" style={{ maxWidth: 420, marginInline: "auto" }}>{text}</p>}
      {action}
    </div>
  );
}

export function Loading({ rows = 3 }: { rows?: number }) {
  const { tx } = useLang();
  return (
    <div className="stack" role="status" aria-label={tx("جارٍ التحميل", "Loading")}>
      {Array.from({ length: rows }, (_, i) => <div className="skeleton" key={i} />)}
    </div>
  );
}

export function ErrorBox({ code }: { code: string }) {
  const { tx } = useLang();
  return <Notice tone="err">{tx("تعذّر تحميل البيانات. حدّث الصفحة وحاول مرة ثانية.", "We couldn't load the data. Refresh the page and try again.")} <span className="ltr">{code}</span></Notice>;
}

export function DemoBanner() {
  const { tx } = useLang();
  return (
    <Notice tone="info">
      {tx(
        "نسخة تجريبية: كل ما يظهر هنا بيانات عينة. لا توجد نتائج فحص حقيقية ولا عمليات دفع حقيقية.",
        "Prototype: everything shown here is sample data. There are no real scan results and no real payments.",
      )}
    </Notice>
  );
}

/* ---------- forms ---------- */
export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && <span className="hint">{hint}</span>}
      {error && <span className="errtext" role="alert">{error}</span>}
    </div>
  );
}

/* ---------- modal ---------- */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const { tx } = useLang();
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose]);
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} ref={ref}>
        <div className="row between" style={{ marginBottom: 12 }}>
          <h3 id={id} style={{ margin: 0 }}>{title}</h3>
          <button className="btn ghost icon-btn" onClick={onClose} aria-label={tx("إغلاق", "Close")}><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- tabs ---------- */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}>{t.label}</button>
      ))}
    </div>
  );
}

/* ---------- data table (turns into cards on small screens) ---------- */
export interface Col<T> {
  key: string;
  label: string;
  render: (row: T) => React.ReactNode;
}
export function DataTable<T>({ cols, rows, rowKey }: { cols: Col<T>[]; rows: T[]; rowKey: (r: T) => string }) {
  return (
    <div className="table-wrap">
      <table className="t">
        <thead>
          <tr>{cols.map((c) => <th key={c.key} scope="col">{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={rowKey(r)}>
              {cols.map((c) => <td key={c.key} data-label={c.label}>{c.render(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- stat card (clickable, carries a filter) ---------- */
export function Stat({ n, label, href, tone }: { n: number | string; label: string; href: string; tone?: string }) {
  return (
    <Link href={href} className="stat">
      <div className="n" style={tone ? { color: `var(--${tone})` } : undefined}>{n}</div>
      <div className="l">{label}</div>
    </Link>
  );
}

export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div className="bar" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <i style={{ width: `${value}%` }} />
    </div>
  );
}

export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useReveal<HTMLDivElement>();
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

/* ---------- toasts ---------- */
interface ToastApi {
  ok: (m: string) => void;
  err: (m: string) => void;
}
const ToastCtx = createContext<ToastApi | null>(null);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<{ id: number; m: string; err: boolean }[]>([]);
  const push = useCallback((m: string, err: boolean) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, m, err }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4200);
  }, []);
  const value: ToastApi = { ok: (m) => push(m, false), err: (m) => push(m, true) };
  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="toasts" aria-live="polite">
        {items.map((i) => <div key={i.id} className={`toast ${i.err ? "err" : ""}`}>{i.m}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}
export function useToast(): ToastApi {
  const c = useContext(ToastCtx);
  if (!c) throw new Error("useToast outside ToastProvider");
  return c;
}

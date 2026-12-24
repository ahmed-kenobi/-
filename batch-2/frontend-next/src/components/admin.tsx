"use client";

import { useState } from "react";
import { api } from "../api/client";
import { Badge, Btn, Card, DataTable, Empty, ErrorBox, Field, Loading, Notice, PageHead, useToast } from "./ui";
import { companies } from "./team";
import { BUNDLES, PACKAGES } from "../lib/data/services";
import { uid, update, useExtra } from "../lib/extra";
import { errorText, useApi } from "../lib/hooks";
import { useLang } from "../lib/lang";

export function AdminTeam() {
  const { tx } = useLang();
  const toast = useToast();
  const members = useApi(() => api.admin.members());
  const { teams } = useExtra();
  const [org, setOrg] = useState("demo-co");
  const [email, setEmail] = useState("");
  if (members.loading) return <Loading />;
  if (members.error) return <ErrorBox code={members.error} />;
  const run = async (p: Promise<void>) => {
    try { await p; toast.ok(tx("تم الحفظ", "Saved")); } catch (e) { toast.err(errorText((e as Error).message, tx)); }
  };
  const orgs = companies();
  return (
    <>
      <PageHead title={tx("المستخدمين والأدوار", "Users and roles")} sub={tx("تغيير الدور يسري من الدخول القادم للمستخدم.", "A role change applies at the user's next sign-in.")} />
      <Card style={{ marginBottom: 16 }}>
        <div className="filters">
          <select aria-label={tx("الشركة", "Company")} value={org} onChange={(e) => setOrg(e.target.value)}>{orgs.map((o) => <option key={o.key} value={o.key}>{o.name}</option>)}</select>
          <input aria-label={tx("البريد", "Email")} type="email" dir="ltr" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Btn onClick={() => { run(api.admin.addMember(org, email)); setEmail(""); }}>{tx("إضافة موظف", "Add employee")}</Btn>
        </div>
      </Card>
      <DataTable rows={(members.data ?? []).filter((m) => m.org === org)} rowKey={(m) => m.id} cols={[
        { key: "n", label: tx("الاسم", "Name"), render: (m) => <>{m.name} <span className="ltr muted small">{m.email}</span></> },
        { key: "r", label: tx("الدور", "Role"), render: (m) => (
          <select aria-label={tx("الدور", "Role")} value={m.role} onChange={(e) => run(api.admin.setMemberRole(m.id, e.target.value as "admin" | "member"))}>
            <option value="admin">{tx("مدير الشركة", "Company owner")}</option><option value="member">{tx("موظف", "Employee")}</option>
          </select>) },
        { key: "t", label: tx("الفريق", "Team"), render: (m) => (
          <select aria-label={tx("الفريق", "Team")} value={teams[m.email] ?? "tech"} onChange={(e) => update((x) => { x.teams[m.email] = e.target.value as "cyber" | "tech"; })}>
            <option value="cyber">{tx("الأمن السيبراني", "Cybersecurity")}</option><option value="tech">{tx("التقني", "Tech")}</option>
          </select>) },
        { key: "x", label: "", render: (m) => <Btn variant="ghost" size="sm" onClick={() => { if (window.confirm(tx("تحذف هذا المستخدم؟", "Remove this user?"))) run(api.admin.removeMember(m.id)); }}>{tx("حذف", "Remove")}</Btn> },
      ]} />
    </>
  );
}

export function AdminContent() {
  const { tx, l } = useLang();
  const toast = useToast();
  const { about, prices, reviews } = useExtra();
  const [r, setR] = useState({ name: "", text: "", stars: 5 });
  const saved = () => toast.ok(tx("تم الحفظ", "Saved"));
  const names = { ar: "العربية", en: "English" } as const;
  return (
    <>
      <PageHead title={tx("محتوى الموقع والأسعار", "Site content and prices")} />
      <Card style={{ marginBottom: 16 }}>
        <h3>{tx("من نحن", "About us")}</h3>
        {(Object.keys(names) as (keyof typeof names)[]).map((k) => (
          <Field key={k} label={names[k]} htmlFor={`ab-${k}`}>
            <textarea id={`ab-${k}`} dir={k === "ar" ? "rtl" : "ltr"} defaultValue={about[k]} maxLength={600} onBlur={(e) => { if (e.target.value.trim() && e.target.value !== about[k]) { update((x) => { x.about[k] = e.target.value.trim(); }); saved(); } }} />
          </Field>
        ))}
      </Card>
      <Card style={{ marginBottom: 16 }}>
        <h3>{tx("أسعار الباقات والبكجات شهريًا بالريال", "Monthly package and bundle prices in SAR")}</h3>
        <div className="grid g3">
          {[...PACKAGES, ...BUNDLES].map((p) => (
            <Field key={p.id} label={l(p.name)} htmlFor={p.id}>
              <input id={p.id} type="number" min={1} dir="ltr" defaultValue={prices[p.id] ?? p.monthly} onBlur={(e) => { const n = Math.round(Number(e.target.value)); if (n > 0 && n !== (prices[p.id] ?? p.monthly)) { update((x) => { x.prices[p.id] = n; }); saved(); } }} />
            </Field>
          ))}
        </div>
      </Card>
      <Card>
        <h3>{tx("آراء العملاء", "Customer reviews")}</h3>
        <Notice>{tx("أضف فقط رأيًا حقيقيًا وصلك من عميل ووافق على نشره. القسم يبقى مخفي إلى أن يظهر تقييم واحد على الأقل.", "Only add a real review from a customer who agreed to publish it. The section stays hidden until at least one review is visible.")}</Notice>
        <div className="filters">
          <input aria-label={tx("اسم العميل", "Customer name")} placeholder={tx("اسم العميل", "Customer name")} value={r.name} onChange={(e) => setR({ ...r, name: e.target.value })} />
          <input aria-label={tx("نص الرأي", "Review text")} placeholder={tx("نص الرأي", "Review text")} value={r.text} onChange={(e) => setR({ ...r, text: e.target.value })} />
          <select aria-label={tx("التقييم", "Rating")} value={r.stars} onChange={(e) => setR({ ...r, stars: Number(e.target.value) })}><option value={5}>5 ★</option><option value={4}>4 ★</option></select>
          <Btn onClick={() => { if (!r.name.trim() || !r.text.trim()) return; update((x) => { x.reviews.push({ id: uid("RV"), name: r.name.trim(), text: r.text.trim(), stars: r.stars as 4 | 5, visible: true }); }); setR({ name: "", text: "", stars: 5 }); saved(); }}>{tx("إضافة", "Add")}</Btn>
        </div>
        {reviews.map((v) => (
          <div key={v.id} className="row-item">
            <span className="grow">{v.name}: {v.text} <Badge tone={v.visible ? "ok" : undefined}>{v.visible ? tx("ظاهر", "Visible") : tx("مخفي", "Hidden")}</Badge></span>
            <Btn size="sm" variant="line" onClick={() => update((x) => { x.reviews = x.reviews.map((y) => (y.id === v.id ? { ...y, visible: !y.visible } : y)); })}>{v.visible ? tx("إخفاء", "Hide") : tx("إظهار", "Show")}</Btn>
            <Btn size="sm" variant="ghost" onClick={() => update((x) => { x.reviews = x.reviews.filter((y) => y.id !== v.id); })}>{tx("حذف", "Delete")}</Btn>
          </div>
        ))}
      </Card>
    </>
  );
}

export function AdminSupport() {
  const { tx, fmtDate } = useLang();
  const rows = useExtra().support;
  const close = (id: string) => update((x) => { x.support = x.support.map((t) => (t.id === id ? { ...t, status: "closed" } : t)); });
  return (
    <>
      <PageHead title={tx("تذاكر الزوار", "Visitor tickets")} sub={tx("فيها طلبات التفاوض على الأسعار. الرد يكون بالبريد خارج المنصة.", "Includes price negotiation requests. Reply by email outside the platform.")} />
      {rows.length === 0 ? <Empty title={tx("ما فيه تذاكر.", "No tickets.")} /> : rows.map((t) => (
        <Card key={t.id} style={{ marginBottom: 12 }}>
          <div className="row between"><b>{t.subject}</b><Badge tone={t.status === "open" ? "amber" : "ok"}>{t.status === "open" ? tx("مفتوحة", "Open") : tx("مغلقة", "Closed")}</Badge></div>
          <div className="muted small"><span className="ltr">{t.from}</span> · {fmtDate(t.date)}</div>
          <p>{t.body}</p>
          {t.status === "open" && <Btn size="sm" variant="line" onClick={() => close(t.id)}>{tx("إغلاق", "Close")}</Btn>}
        </Card>
      ))}
    </>
  );
}

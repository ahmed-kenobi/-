"use client";

import { Building2, FolderKanban, ShieldAlert, Users } from "lucide-react";
import { Btn, Card, Reveal } from "../../../components/ui";
import { useLang } from "../../../lib/lang";

export default function Companies() {
  const { tx } = useLang();
  const items = [
    { i: <FolderKanban />, t: tx("مشاريع مستقلة داخل منظمة واحدة", "Independent projects in one organisation"), d: tx("لكل مشروع أصوله ونتائجه ومهامه وأدلته وتقاريره، وحالة التحقق الخاصة به.", "Each project keeps its own assets, findings, tasks, evidence, reports and verification status.") },
    { i: <ShieldAlert />, t: tx("مخاطر بأولويات", "Prioritised risks"), d: tx("النتائج مرتبة حسب الخطورة. اضغط أي رقم في لوحة المتابعة لترى قائمته.", "Findings are ranked by severity. Click a number on the dashboard to see its list.") },
    { i: <Users />, t: tx("مدير منظمة وأعضاء", "Admin and members"), d: tx("دوران فقط، وتحدد أنت من يقدر على الإجراءات الحساسة.", "Two roles only. You decide who can do sensitive actions.") },
    { i: <Building2 />, t: tx("فوترة واضحة", "Clear billing"), d: tx("اشتراك شهري أو منتج لمرة واحدة أو عرض سعر مخصص، ولا يبدأ الدفع قبل الموافقة.", "A monthly subscription, a one-time product or a custom quotation, and nothing is paid before approval.") },
  ];
  return (
    <section className="section">
      <div className="container">
        <span className="eyebrow">{tx("للشركات", "For companies")}</span>
        <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)" }}>{tx("اعرف ما تصلحه أولًا", "Know what to fix first")}</h1>
        <p className="lead">{tx("مساحة عمل يعرف منها فريقك ما يصلحه أولًا، ومن المسؤول عنه، وهل تم التحقق منه.", "A workspace where your team sees what to fix first, who owns it and whether it was verified.")}</p>
        <div className="grid g2" style={{ marginTop: 28 }}>
          {items.map((c, k) => <Reveal key={k}><Card className="hover-lift"><div style={{ color: "var(--accent-d)" }}>{c.i}</div><h3 style={{ marginTop: 8 }}>{c.t}</h3><p className="muted" style={{ margin: 0 }}>{c.d}</p></Card></Reveal>)}
        </div>
        <div className="row" style={{ marginTop: 28 }}>
          <Btn href="/services/">{tx("اعرض الخدمات", "View services")}</Btn>
          <Btn href="/register/" variant="line">{tx("ابدأ الآن", "Get started")}</Btn>
        </div>
      </div>
    </section>
  );
}

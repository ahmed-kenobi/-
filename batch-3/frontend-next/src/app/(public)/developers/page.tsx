"use client";

import { GitPullRequest, RefreshCw, ClipboardList, ShieldAlert } from "lucide-react";
import { Btn, Card, Reveal } from "../../../components/ui";
import { useLang } from "../../../lib/lang";

export default function Developers() {
  const { tx } = useLang();
  const items = [
    { i: <ClipboardList />, t: tx("اطلب مراجعة", "Request a review"), d: tx("اكتب ما تريد مراجعته، والتقنيات المستخدمة، والموعد المطلوب.", "Tell us what to review, the stack and your target date.") },
    { i: <ShieldAlert />, t: tx("نتائج تعرف كيف تعالجها", "Findings you can act on"), d: tx("لكل نتيجة وصف وأثر وخطوات إصلاح مقترحة.", "Each finding comes with a description, its impact and suggested fix steps.") },
    { i: <RefreshCw />, t: tx("أدلة وإعادة اختبار", "Evidence and retest"), d: tx("أرفق دليل الإصلاح، واطلب إعادة الاختبار، وتابع النتيجة.", "Attach proof of the fix, request a retest and follow the result.") },
    { i: <GitPullRequest />, t: tx("مراجعة تغييرات آمنة", "Secure change review"), d: tx("اطلب مراجعة أمنية لتغيير محدد قبل دمجه.", "Ask for a security review of a specific change before it merges.") },
  ];
  return (
    <section className="section">
      <div className="container">
        <span className="eyebrow">{tx("للمطورين", "For developers")}</span>
        <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)" }}>{tx("راجع أمان كودك ضمن طريقة عملك", "Security review that fits how you build")}</h1>
        <p className="lead">{tx("حوّل ملاحظات المراجعة إلى مهام، ووثّق التحقق من كل إصلاح.", "Turn review notes into tasks and record how each fix was verified.")}</p>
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

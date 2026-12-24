"use client";

import { Card } from "../../../components/ui";
import { useLang } from "../../../lib/lang";

export default function Trust() {
  const { tx } = useLang();
  const will = [
    tx("نحدد النطاق والسعر ونوافق عليهما معك قبل بدء العمل.", "We agree scope and price with you before work starts."),
    tx("نعرض النتائج مع الخطورة والأثر وخطوات المعالجة المقترحة.", "We present findings with severity, impact and suggested remediation."),
    tx("نربط كل إصلاح بدليل وحالة تحقق.", "We link every fix to evidence and a verification status."),
    tx("نبقي بيانات كل منظمة ومشروع منفصلة.", "We keep each organisation's and project's data separate."),
  ];
  const wont = [
    tx("لا نضمن الحماية الكاملة أو منع كل هجوم.", "We do not guarantee complete protection or that every attack is prevented."),
    tx("لا ندّعي شهادات اعتماد أو امتثالًا لمعايير ما لم يثبت ذلك لاحقًا بوثائق.", "We do not claim certifications or compliance unless later documented."),
    tx("لا نقدم مراقبة على مدار الساعة ولا مركز عمليات أمنية.", "We do not offer 24/7 monitoring or a security operations centre."),
    tx("لا نجري فحصًا أو دفعًا حقيقيًا في هذا النموذج الأولي.", "No real scan or payment happens in this prototype."),
  ];
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 900 }}>
        <span className="eyebrow">{tx("الثقة والشفافية", "Trust & transparency")}</span>
        <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)" }}>{tx("ما نفعله وما لا نفعله", "What we do and what we don't")}</h1>
        <p className="lead">{tx("اقرأها قبل أن تطلب.", "Read this before you order.")}</p>
        <div className="grid g2" style={{ marginTop: 24 }}>
          <Card><h3>{tx("نلتزم بالتالي", "What we commit to")}</h3><ul className="check">{will.map((x, i) => <li key={i}>{x}</li>)}</ul></Card>
          <Card><h3>{tx("ما لا نقدمه", "What we don't offer")}</h3><ul className="check">{wont.map((x, i) => <li key={i}>{x}</li>)}</ul></Card>
        </div>
      </div>
    </section>
  );
}

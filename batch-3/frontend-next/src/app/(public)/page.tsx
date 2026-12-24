"use client";

import Link from "next/link";
import { ArrowRight, Building2, Code2, Compass, ClipboardCheck, FileText, Gauge, Layers, ListChecks, ShieldCheck, Wrench } from "lucide-react";
import { HeroArt } from "../../components/HeroArt";
import { AboutSection, Pricing, Reviews } from "../../components/Landing";
import { Btn, Card, Reveal } from "../../components/ui";
import { useLang } from "../../lib/lang";

export default function Home() {
  const { tx } = useLang();
  const steps = [
    { i: <Compass size={22} />, t: tx("فهم الوضع", "Understand"), d: tx("نقيّم وضعك الأمني الحالي ضمن نطاق متفق عليه.", "We assess where you stand, within an agreed scope.") },
    { i: <Gauge size={22} />, t: tx("تحديد المخاطر", "Prioritise"), d: tx("نحدد المخاطر ونرتبها حسب الأثر.", "Identify risks and rank them by impact.") },
    { i: <Wrench size={22} />, t: tx("تخطيط المعالجة", "Plan"), d: tx("نحوّل النتائج إلى خطة فيها مسؤول وموعد لكل بند.", "We turn findings into a plan with an owner and date for each item.") },
    { i: <ListChecks size={22} />, t: tx("تتبع التحسين", "Track"), d: tx("نتابع المهام وحالة كل نتيجة.", "We follow each task and finding.") },
    { i: <ClipboardCheck size={22} />, t: tx("الأدلة والتحقق", "Verify"), d: tx("نرتّب الأدلة ونتأكد من الإصلاحات.", "We organise the evidence and check the fixes.") },
    { i: <FileText size={22} />, t: tx("التقارير", "Report"), d: tx("تقرير يوضّح ما تم وما بقي.", "A report shows what's done and what's left.") },
  ];
  return (
    <>
      <section className="hero">
        <div className="container">
          <div>
            <span className="eyebrow" style={{ color: "var(--red-text)" }}>{tx("منصة لإدارة الأمن السيبراني", "A cybersecurity management platform")}</span>
            <h1>{tx("أمنك يبدأ من معرفة نقاط ضعفك.", "Security starts with knowing your weak spots.")}</h1>
            <p className="lead">
              {tx(
                "نفحص موقعك وتطبيقك، ونساعدك تسدّ الثغرات.",
                "We test your website and app, and help you close the gaps.",
              )}
            </p>
            <div className="row" style={{ marginTop: 24 }}>
              <Btn href="/services/">{tx("اعرض الخدمات", "View services")}<ArrowRight size={18} className="flip" /></Btn>
              <Btn href="/contact/" variant="line">{tx("اطلب استشارة", "Request a consultation")}</Btn>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>

      <section className="section" id="how">
        <div className="container">
          <Reveal>
            <span className="eyebrow">{tx("طريقة العمل", "How it works")}</span>
            <h2>{tx("الأمن يحتاج متابعة مستمرة", "Security needs ongoing follow-up")}</h2>
          </Reveal>
          <ol className="cycle" style={{ marginTop: 24 }}>
            {steps.map((s, i) => (
              <li key={i} className="hover-lift"><div style={{ color: "var(--accent-d)" }}>{s.i}</div><b>{s.t}</b><p className="muted small" style={{ margin: "6px 0 0" }}>{s.d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <AboutSection />

      <section className="section">
        <div className="container">
          <Reveal>
            <span className="eyebrow">{tx("ما تراه داخل المنصة", "Inside the platform")}</span>
            <h2>{tx("مكان واحد لعملك الأمني", "One place for your security work")}</h2>
            <p className="lead">{tx("بدل الملفات المتفرقة والرسائل الضائعة، تجد المشاريع والأصول والنتائج والمهام والأدلة والتقارير في مكان واحد.", "No more scattered files and lost messages. Projects, assets, findings, tasks, evidence and reports sit in one place.")}</p>
          </Reveal>
          <div className="grid g3" style={{ marginTop: 28 }}>
            {[
              { i: <Layers />, t: tx("مشاريع مستقلة", "Independent projects"), d: tx("لكل مشروع أصوله ونتائجه ومهامه وأدلته وتقاريره.", "Each project has its own assets, findings, tasks, evidence and reports.") },
              { i: <ShieldCheck />, t: tx("تعرف من أين تبدأ", "Know where to start"), d: tx("الأخطر يظهر أولًا، ومعه المسؤول وموعد الإصلاح.", "The most severe comes first, with its owner and due date.") },
              { i: <ClipboardCheck />, t: tx("إصلاح بدليل", "Fixes with proof"), d: tx("لكل إصلاح دليل وحالة تحقق.", "Every fix has evidence and a verification status.") },
            ].map((c, k) => (
              <Reveal key={k}><Card className="hover-lift"><div style={{ color: "var(--accent-d)" }}>{c.i}</div><h3 style={{ marginTop: 10 }}>{c.t}</h3><p className="muted" style={{ margin: 0 }}>{c.d}</p></Card></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section band">
        <div className="container">
          <Reveal>
            <span className="eyebrow">{tx("لمن الموقع", "Who it's for")}</span>
            <h2>{tx("اختر الأنسب لك", "Choose what fits you")}</h2>
          </Reveal>
          <div className="grid g3" style={{ marginTop: 20 }}>
            <Reveal><Card className="hover-lift"><Building2 /><h3>{tx("الشركات", "Companies")}</h3><p className="muted">{tx("مساحة لمنظمتك، فيها عدة مشاريع وأعضاء وصلاحيات.", "A workspace for your organisation with projects, members and permissions.")}</p><Link href="/companies/">{tx("للشركات", "For companies")}</Link></Card></Reveal>
            <Reveal><Card className="hover-lift"><Code2 /><h3>{tx("المطورون", "Developers")}</h3><p className="muted">{tx("نظّم المراجعات، وافهم النتائج، ووثّق التحقق.", "Organise reviews, understand findings and record verification.")}</p><Link href="/developers/">{tx("للمطورين", "For developers")}</Link></Card></Reveal>
            <Reveal><Card className="hover-lift"><ShieldCheck /><h3>{tx("خدمات بنطاق محدد", "Scoped services")}</h3><p className="muted">{tx("مراجعات واستشارات وورش. نتفق معك على النطاق والسعر قبل البدء.", "Reviews, consultations and workshops. We agree scope and price with you before starting.")}</p><Link href="/services/">{tx("كل الخدمات", "All services")}</Link></Card></Reveal>
          </div>
        </div>
      </section>


      <Pricing />

      <section className="section">
        <div className="container">
          <Card style={{ background: "var(--ink)", color: "#fff", textAlign: "center", padding: 40 }}>
            <h2 style={{ color: "#fff" }}>{tx("قل لنا ما تحتاجه", "Tell us what you need")}</h2>
            <p style={{ color: "#aebfcc", maxWidth: 560, marginInline: "auto" }}>{tx("نقترح عليك نطاقًا مناسبًا والخطوة التالية.", "We'll suggest a suitable scope and the next step.")}</p>
            <div className="row" style={{ justifyContent: "center" }}>
              <Btn href="/contact/">{tx("اطلب استشارة", "Request a consultation")}</Btn>
              <Btn href="/register/" variant="line" className="">{tx("ابدأ الآن", "Get started")}</Btn>
            </div>
          </Card>
        </div>
      </section>
      <Reviews />
    </>
  );
}

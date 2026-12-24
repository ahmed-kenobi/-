"use client";

import { useState } from "react";
import { Badge, Btn, Card, Reveal, Tabs } from "./ui";
import { BUNDLES, PACKAGES, SERVICES, serviceBySlug } from "../lib/data/services";
import { useExtra } from "../lib/extra";
import { useLang } from "../lib/lang";

export function AboutSection() {
  const { tx, lang } = useLang();
  const { about } = useExtra();
  return (
    <section className="section band" id="about">
      <div className="container">
        <Reveal>
          <h2>{tx("من نحن", "About us")}</h2>
          <p className="lead">{about[lang] || about.ar}</p>
        </Reveal>
      </div>
    </section>
  );
}

export function Pricing() {
  const { tx, l, fmtMoney } = useLang();
  const { prices } = useExtra();
  const [tab, setTab] = useState<"packages" | "bundles">("packages");
  const fixed = SERVICES.filter((s) => s.model === "one_time").length;
  return (
    <section className="section" id="pricing">
      <div className="container">
        <h2>{tx("الأسعار", "Pricing")}</h2>
        <p className="muted">{tx("الأسعار تجريبية للعرض فقط ولا تمثل التزامًا تجاريًا نهائيًا.", "Prices are demo values for illustration and are not a final commercial commitment.")}</p>
        <Tabs value={tab} onChange={setTab} tabs={[{ id: "packages", label: tx("باقات الشركات", "Company packages") }, { id: "bundles", label: tx("بكجات المطورين والأفراد", "Developer bundles") }]} />
        {tab === "packages" ? (
          <div className="grid g3">
            {PACKAGES.map((p) => (
              <Card key={p.id} className={`plan ${p.highlight ? "hl" : ""}`}>
                <h3>{l(p.name)}</h3>
                <p className="muted">{l(p.tagline)}</p>
                <div className="price">{fmtMoney(prices[p.id] ?? p.monthly)}<span className="muted small"> / {tx("شهر", "month")}</span></div>
                <ul className="check">{p.features.map((f, k) => <li key={k}>{l(f)}</li>)}</ul>
                <div className="row">
                  <Btn href={`/account/checkout/?kind=subscription&item=${p.id}`}>{tx("ابدأ الآن", "Get started")}</Btn>
                  <Btn href={`/support/?subject=negotiate&item=${p.id}`} variant="line">{tx("تفاوض على السعر", "Negotiate the price")}</Btn>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid g2">
            {BUNDLES.map((b) => (
              <Card key={b.id} className={`plan ${b.exclusive ? "hl" : ""}`}>
                <div className="row between"><h3 style={{ margin: 0 }}>{l(b.name)}</h3>{b.exclusive && <Badge tone="crit">{tx("فيه ميزة حصرية", "Has an exclusive feature")}</Badge>}</div>
                <p className="muted">{l(b.tagline)}</p>
                <div className="price">{fmtMoney(prices[b.id] ?? b.monthly)}<span className="muted small"> / {tx("شهر", "month")}</span></div>
                <ul className="check">
                  {b.services.map((slug) => <li key={slug}>{l(serviceBySlug(slug)!.title)}</li>)}
                  {b.exclusive && <li><b>{l(b.exclusive)}</b></li>}
                </ul>
                <Btn href={`/account/checkout/?kind=subscription&item=${b.id}`}>{tx("اشترك", "Subscribe")}</Btn>
              </Card>
            ))}
          </div>
        )}
        <Card style={{ marginTop: 18 }}>
          <div className="row between">
            <div>
              <h3>{tx("خدمات لمرة واحدة وطلبات مخصصة", "One-time services and custom requests")}</h3>
              <p className="muted" style={{ margin: 0 }}>{tx("الخدمات ذات النطاق الثابت:", "Fixed-scope services:")} {fixed}. {tx("والبقية بعرض سعر بعد مراجعة نطاقك.", "The rest are quoted after we review your scope.")}</p>
            </div>
            <Btn href="/services/" variant="dark">{tx("اعرض الخدمات", "View services")}</Btn>
          </div>
        </Card>
      </div>
    </section>
  );
}

/** يختفي القسم كله إلى أن يضيف مدير المنصة تقييمًا حقيقيًا. */
export function Reviews() {
  const { tx } = useLang();
  const shown = useExtra().reviews.filter((r) => r.visible);
  if (!shown.length) return null;
  return (
    <section className="section band" id="reviews">
      <div className="container">
        <h2>{tx("آراء العملاء", "Customer reviews")}</h2>
        <div className="grid g3">
          {shown.map((r) => (
            <Card key={r.id} className="quote-card">
              <div className="stars" aria-label={`${r.stars} / 5`}>{"★".repeat(r.stars)}{"☆".repeat(5 - r.stars)}</div>
              <p>{r.text}</p>
              <b>{r.name}</b>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

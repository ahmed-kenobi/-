"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Btn, Card } from "../../../components/ui";
import { GROUPS, SERVICES } from "../../../lib/data/services";
import { useLang } from "../../../lib/lang";

export default function Services() {
  const { tx, l, fmtMoney } = useLang();
  const [g, setG] = useState<string>("all");
  const list = SERVICES.filter((s) => g === "all" || s.group === g);
  return (
    <section className="section">
      <div className="container">
        <span className="eyebrow">{tx("الخدمات", "Services")}</span>
        <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)" }}>{tx("اختر الخدمة التي تحتاجها", "Choose the service you need")}</h1>
        <p className="lead">{tx(`${SERVICES.length} خدمة. بعضها بسعر ثابت لمرة واحدة، والبقية بعرض سعر بعد مراجعة النطاق.`, `${SERVICES.length} services. Some are fixed-price one-time products; the rest use a quotation after scope review.`)}</p>
        <div className="filters" role="group" aria-label={tx("تصفية الخدمات", "Filter services")} style={{ margin: "20px 0" }}>
          <button className={`chip ${g === "all" ? "on" : ""}`} aria-pressed={g === "all"} onClick={() => setG("all")}>{tx("الكل", "All")}</button>
          {Object.entries(GROUPS).map(([k, v]) => (
            <button key={k} className={`chip ${g === k ? "on" : ""}`} aria-pressed={g === k} onClick={() => setG(k)}>{l(v)}</button>
          ))}
        </div>
        <div className="grid g3">
          {list.map((s) => (
            <Card key={s.slug} className="hover-lift">
              <div className="row between"><Badge>{l(GROUPS[s.group])}</Badge><Badge tone={s.model === "one_time" ? "accent" : ""}>{s.model === "one_time" ? tx("سعر ثابت", "Fixed price") : tx("عرض مخصص", "Custom quote")}</Badge></div>
              <h3 style={{ marginTop: 10 }}>{l(s.title)}</h3>
              <p className="muted">{l(s.summary)}</p>
              <p className="small muted">{tx("تقدير أولي يبدأ من", "Preliminary estimate from")} <b>{fmtMoney(s.from)}</b></p>
              <Link href={`/services/${s.slug}/`} className="btn line sm">{tx("التفاصيل", "Details")}</Link>
            </Card>
          ))}
        </div>
        <div style={{ marginTop: 28 }}><Btn href="/contact/" variant="dark">{tx("مو متأكد؟ اطلب استشارة", "Not sure? Request a consultation")}</Btn></div>
      </div>
    </section>
  );
}

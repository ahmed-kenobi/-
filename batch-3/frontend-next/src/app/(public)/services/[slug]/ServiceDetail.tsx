"use client";

import Link from "next/link";
import { Btn, Card } from "../../../../components/ui";
import { GROUPS, serviceBySlug } from "../../../../lib/data/services";
import { useLang } from "../../../../lib/lang";

export function ServiceDetail({ slug }: { slug: string }) {
  const { tx, l, fmtMoney } = useLang();
  const s = serviceBySlug(slug)!;
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 860 }}>
        <Link href="/services/" className="small">{tx("كل الخدمات", "All services")}</Link>
        <p className="eyebrow" style={{ marginTop: 14 }}>{l(GROUPS[s.group])}</p>
        <h1 style={{ fontSize: "clamp(1.8rem,3.6vw,2.6rem)" }}>{l(s.title)}</h1>
        <p className="lead">{l(s.summary)}</p>
        <div className="stack" style={{ marginTop: 22 }}>
          <Card><h3>{tx("الغرض", "Purpose")}</h3><p style={{ margin: 0 }}>{l(s.purpose)}</p></Card>
          <Card><h3>{tx("ما يشمله النطاق", "What the scope covers")}</h3><ul className="check">{s.scope.map((x, i) => <li key={i}>{l(x)}</li>)}</ul></Card>
          <Card><h3>{tx("لمن تناسب", "Who it's for")}</h3><p style={{ margin: 0 }}>{l(s.suitable)}</p></Card>
          <Card><h3>{tx("وش بعد الطلب", "What happens next")}</h3><p style={{ margin: 0 }}>{l(s.next)}</p></Card>
          <Card>
            <h3>{tx("التسعير", "Pricing")}</h3>
            <p style={{ margin: 0 }}>
              {s.model === "one_time"
                ? tx("منتج بنطاق ثابت ويُدفع لمرة واحدة بعد الموافقة.", "A fixed-scope product, paid once after approval.")
                : tx("عرض سعر مخصص بعد مراجعة نطاقك. التقدير الأولي غير ملزم.", "A custom quotation after we review your scope. The preliminary estimate is not binding.")}
              {" "}{tx("يبدأ التقدير الأولي من", "The preliminary estimate starts from")} <b>{fmtMoney(s.from)}</b> ({tx("قيمة تجريبية", "demo value")}).
            </p>
          </Card>
        </div>
        <div className="row" style={{ marginTop: 24 }}>
          <Btn href={`/request/?service=${s.slug}`}>{s.model === "one_time" ? tx("اطلب هذه الخدمة", "Request this service") : tx("اطلب عرض سعر", "Request a quotation")}</Btn>
          <Btn href="/contact/" variant="line">{tx("اطلب استشارة", "Request a consultation")}</Btn>
        </div>
      </div>
    </section>
  );
}

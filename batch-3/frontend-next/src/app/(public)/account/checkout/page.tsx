"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api } from "../../../../api/client";
import { homeFor } from "../../../../components/PublicShell";
import { Btn, Card, Empty, Loading, Notice } from "../../../../components/ui";
import { BUNDLES, PACKAGES, serviceBySlug } from "../../../../lib/data/services";
import { useExtra } from "../../../../lib/extra";
import { errorText, useApi } from "../../../../lib/hooks";
import { useLang } from "../../../../lib/lang";
import type { OrderKind } from "../../../../lib/types";

function Checkout() {
  const { tx, l, fmtMoney } = useLang();
  const router = useRouter();
  const sp = useSearchParams();
  const kind = (sp.get("kind") ?? "subscription") as OrderKind;
  const item = sp.get("item") ?? "";
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const extra = useExtra();
  const quote = useApi(() => (kind === "custom" ? api.quotes.get(item) : Promise.resolve(undefined)), [kind, item]);
  const session = useApi(() => api.auth.session());
  if (quote.loading || session.loading) return <Loading />;
  if (!session.data?.mfaPassed) { router.replace("/login/"); return <Loading />; }

  let title = "", amount = 0, ready = true, note = "";
  if (kind === "subscription") {
    const p = [...PACKAGES, ...BUNDLES].find((x) => x.id === item);
    if (!p) return <Empty title={tx("العنصر غير موجود", "Item not found")} />;
    title = l(p.name); amount = extra.prices[p.id] ?? p.monthly;
  } else if (kind === "one_time") {
    const s = serviceBySlug(item);
    if (!s) return <Empty title={tx("العنصر غير موجود", "Item not found")} />;
    title = l(s.title); amount = s.from;
  } else {
    const q = quote.data;
    if (!q) return <Empty title={tx("عرض السعر غير موجود", "Quotation not found")} />;
    const s = serviceBySlug(q.serviceSlug);
    title = s ? l(s.title) : q.serviceSlug;
    amount = q.revisions[q.revisions.length - 1]?.price ?? 0;
    if (q.status !== "approved") { ready = false; note = tx("لا يمكن الدفع قبل الموافقة على عرض السعر.", "Payment is not possible before the quotation is approved."); }
  }
  async function pay() {
    setBusy(true);
    try {
      await api.orders.checkout({ kind, itemId: item });
      const s = await api.auth.session();
      router.push(s ? homeFor(s.workspace) : "/");
    } catch (x) {
      setErr((x as Error).message);
      setBusy(false);
    }
  }
  return (
    <Card>
      <Notice tone="info">{tx("محاكاة: لا توجد بطاقة ولا دفع حقيقي. الضغط على الزر يفعّل الحساب في النموذج فقط.", "Simulation: no card and no real payment. The button only activates the account in this prototype.")}</Notice>
      {err && <Notice tone="err">{errorText(err, tx)}</Notice>}
      {note && <Notice tone="err">{note}</Notice>}
      <h3>{title}</h3>
      <p className="price">{fmtMoney(amount)}{kind === "subscription" && <span className="muted small"> / {tx("شهر", "month")}</span>}</p>
      <Btn onClick={pay} disabled={!ready || busy}>{tx("إتمام الشراء التجريبي", "Complete simulated purchase")}</Btn>
    </Card>
  );
}

export default function Page() {
  const { tx } = useLang();
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 620 }}>
        <h1 style={{ fontSize: "2rem" }}>{tx("إتمام الشراء", "Checkout")}</h1>
        <Suspense fallback={<Loading />}><Checkout /></Suspense>
      </div>
    </section>
  );
}

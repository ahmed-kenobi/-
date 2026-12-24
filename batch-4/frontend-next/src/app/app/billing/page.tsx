"use client";

import { api } from "../../../api/client";
import { Badge, Btn, Card, DataTable, Empty, ErrorBox, Loading, PageHead, QuoteBadge } from "../../../components/ui";
import { PACKAGES, serviceBySlug } from "../../../lib/data/services";
import { useApi } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

export default function Billing() {
  const { tx, l, fmtMoney, fmtDate } = useLang();
  const o = useApi(() => api.orders.list());
  const q = useApi(() => api.quotes.list());
  if (o.loading || q.loading) return <Loading />;
  if (o.error || q.error) return <ErrorBox code={(o.error ?? q.error)!} />;
  const sub = (o.data ?? []).find((x) => x.kind === "subscription" && x.status === "active");
  return (
    <>
      <PageHead title={tx("الفوترة", "Billing")} sub={tx("كل المبالغ محاكاة ولا يوجد دفع حقيقي.", "All amounts are simulated; no real payment takes place.")} actions={<Btn href="/request/" size="sm">{tx("طلب خدمة", "Request a service")}</Btn>} />
      <Card>
        <h3>{tx("الاشتراك الحالي", "Current subscription")}</h3>
        {sub ? <p><b>{l(sub.title)}</b> · {fmtMoney(sub.amount)} / {tx("شهر", "month")} <Badge tone="ok">{tx("نشط", "Active")}</Badge></p> : (
          <><p className="muted">{tx("ما عندك اشتراك شهري حاليًا.", "You have no monthly subscription.")}</p><div className="row">{PACKAGES.map((p) => <Btn key={p.id} size="sm" variant="line" href={`/account/checkout/?kind=subscription&item=${p.id}`}>{l(p.name)}</Btn>)}</div></>)}
      </Card>
      <h3 style={{ marginTop: 22 }}>{tx("عروض الأسعار", "Quotations")}</h3>
      {(q.data ?? []).length === 0 ? <Empty title={tx("لا توجد عروض أسعار بعد", "No quotations yet")} /> : (
        <DataTable rows={q.data!} rowKey={(x) => x.id} cols={[
          { key: "i", label: "ID", render: (x) => <span className="ltr">{x.id}</span> },
          { key: "s", label: tx("الخدمة", "Service"), render: (x) => { const s = serviceBySlug(x.serviceSlug); return s ? l(s.title) : x.serviceSlug; } },
          { key: "st", label: tx("الحالة", "Status"), render: (x) => <QuoteBadge s={x.status} /> },
          { key: "a", label: "", render: (x) => <Btn size="sm" variant="line" href={`/account/quotes/${x.id}/`}>{tx("فتح", "Open")}</Btn> },
        ]} />)}
      <h3 style={{ marginTop: 22 }}>{tx("الطلبات", "Orders")}</h3>
      {(o.data ?? []).length === 0 ? <Empty title={tx("لا توجد طلبات بعد", "No orders yet")} /> : (
        <DataTable rows={o.data!} rowKey={(x) => x.id} cols={[
          { key: "i", label: "ID", render: (x) => <span className="ltr">{x.id}</span> },
          { key: "t", label: tx("البند", "Item"), render: (x) => l(x.title) },
          { key: "m", label: tx("المبلغ", "Amount"), render: (x) => fmtMoney(x.amount) },
          { key: "d", label: tx("التاريخ", "Date"), render: (x) => fmtDate(x.date) },
          { key: "s", label: "", render: () => <Badge>{tx("محاكاة", "Simulated")}</Badge> },
        ]} />)}
    </>
  );
}

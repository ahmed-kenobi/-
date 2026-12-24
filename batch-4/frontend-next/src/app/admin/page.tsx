"use client";

import { api } from "../../api/client";
import { Card, ErrorBox, Loading, PageHead, QuoteBadge, Stat } from "../../components/ui";
import { serviceBySlug } from "../../lib/data/services";
import { useApi } from "../../lib/hooks";
import { useLang } from "../../lib/lang";
import Link from "next/link";

export default function AdminOverview() {
  const { tx, l, fmtMoney } = useLang();
  const a = useApi(() => api.admin.accounts());
  const q = useApi(() => api.admin.quotes());
  const o = useApi(() => api.admin.orders());
  if (a.loading || q.loading || o.loading) return <Loading />;
  if (a.error || q.error || o.error) return <ErrorBox code={(a.error ?? q.error ?? o.error)!} />;
  const qs = q.data ?? [];
  const waiting = qs.filter((x) => x.status === "pending" || x.status === "negotiating");
  return (
    <>
      <PageHead title={tx("إدارة المنصة", "Admin overview")} sub={tx("بيانات تجريبية.", "Demo data.")} />
      <div className="grid g4">
        <Stat n={a.data?.length ?? 0} label={tx("الحسابات", "Accounts")} href="/admin/accounts/" />
        <Stat n={waiting.length} label={tx("طلبات تنتظر الرد", "Requests awaiting a reply")} href="/admin/requests/?status=pending" tone="warn" />
        <Stat n={o.data?.length ?? 0} label={tx("الطلبات", "Orders")} href="/admin/orders/" />
        <Stat n={fmtMoney((o.data ?? []).reduce((s, x) => s + x.amount, 0))} label={tx("إجمالي (محاكاة)", "Total (simulated)")} href="/admin/analytics/" />
      </div>
      <Card style={{ marginTop: 18 }}>
        <h3>{tx("آخر الطلبات", "Latest requests")}</h3>
        {qs.slice(0, 5).map((x) => (
          <div key={x.id} className="row between" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
            <span>{serviceBySlug(x.serviceSlug) ? l(serviceBySlug(x.serviceSlug)!.title) : x.serviceSlug} · {x.ownerName}</span>
            <span className="row"><QuoteBadge s={x.status} /><Link href="/admin/requests/" className="small">{tx("فتح", "Open")}</Link></span>
          </div>))}
      </Card>
    </>
  );
}

"use client";

import { api } from "../../../api/client";
import { Badge, DataTable, Empty, ErrorBox, Loading, PageHead } from "../../../components/ui";
import { useApi } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

export default function Orders() {
  const { tx, l, fmtMoney, fmtDate } = useLang();
  const q = useApi(() => api.admin.orders());
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox code={q.error} />;
  return (
    <>
      <PageHead title={tx("الطلبات والاشتراكات", "Orders and subscriptions")} sub={tx("كلها محاكاة.", "All simulated.")} />
      {(q.data ?? []).length === 0 ? <Empty title={tx("لا توجد طلبات بعد", "No orders yet")} /> : (
        <DataTable rows={q.data!} rowKey={(o) => o.id} cols={[
          { key: "i", label: "ID", render: (o) => <span className="ltr">{o.id}</span> },
          { key: "o", label: tx("العميل", "Customer"), render: (o) => <span className="ltr">{o.owner}</span> },
          { key: "k", label: tx("النوع", "Kind"), render: (o) => <Badge>{o.kind}</Badge> },
          { key: "t", label: tx("البند", "Item"), render: (o) => l(o.title) },
          { key: "a", label: tx("المبلغ", "Amount"), render: (o) => fmtMoney(o.amount) },
          { key: "d", label: tx("التاريخ", "Date"), render: (o) => fmtDate(o.date) },
        ]} />)}
    </>
  );
}

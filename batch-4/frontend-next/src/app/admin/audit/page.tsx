"use client";

import { api } from "../../../api/client";
import { DataTable, Empty, ErrorBox, Loading, PageHead } from "../../../components/ui";
import { useApi } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

export default function Audit() {
  const { tx, fmtDate } = useLang();
  const q = useApi(() => api.admin.audit());
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox code={q.error} />;
  return (
    <>
      <PageHead title={tx("سجل التدقيق", "Audit log")} />
      {(q.data ?? []).length === 0 ? <Empty title={tx("لا توجد سجلات بعد", "No entries yet")} /> : (
        <DataTable rows={q.data!} rowKey={(a) => a.id} cols={[
          { key: "d", label: tx("التاريخ", "Date"), render: (a) => fmtDate(a.date) },
          { key: "a", label: tx("المنفذ", "Actor"), render: (a) => <span className="ltr">{a.actor}</span> },
          { key: "x", label: tx("الإجراء", "Action"), render: (a) => <span className="ltr">{a.action}</span> },
          { key: "t", label: tx("الهدف", "Target"), render: (a) => <span className="ltr">{a.target}</span> },
        ]} />)}
    </>
  );
}

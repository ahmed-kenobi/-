"use client";

import { api } from "../../../api/client";
import { Badge, DataTable, ErrorBox, Loading, PageHead, useToast } from "../../../components/ui";
import { useApi } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

export default function Accounts() {
  const { tx, fmtDate } = useLang();
  const toast = useToast();
  const q = useApi(() => api.admin.accounts());
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox code={q.error} />;
  return (
    <>
      <PageHead title={tx("الحسابات والمنظمات", "Accounts and organisations")} />
      <DataTable rows={q.data ?? []} rowKey={(a) => a.id} cols={[
        { key: "n", label: tx("الاسم", "Name"), render: (a) => a.name },
        { key: "e", label: tx("البريد", "Email"), render: (a) => <span className="ltr">{a.email}</span> },
        { key: "k", label: tx("النوع", "Type"), render: (a) => <Badge>{a.kind === "company" ? tx("شركة", "Company") : tx("مطور", "Developer")}</Badge> },
        { key: "o", label: tx("المنظمة", "Organisation"), render: (a) => a.org ?? "—" },
        { key: "c", label: tx("الإنشاء", "Created"), render: (a) => fmtDate(a.created) },
        { key: "s", label: tx("الحالة", "State"), render: (a) => (
          <select aria-label={tx("حالة الحساب", "Account state")} value={a.state} onChange={async (e) => { await api.admin.setAccountState(a.id, e.target.value as typeof a.state); toast.ok(tx("تم تحديث الحالة", "State updated")); }}>
            <option value="new">{tx("جديد", "New")}</option><option value="pending">{tx("قيد المراجعة", "Pending")}</option><option value="active">{tx("نشط", "Active")}</option>
          </select>) },
      ]} />
    </>
  );
}

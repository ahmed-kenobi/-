"use client";

import { useState } from "react";
import { api } from "../../../api/client";
import { useCan } from "../../../components/views";
import { Badge, Btn, Card, DataTable, ErrorBox, Loading, PageHead, useToast } from "../../../components/ui";
import { errorText, useApi } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

export default function Members() {
  const { tx } = useLang();
  const toast = useToast();
  const can = useCan();
  const q = useApi(() => api.members.list());
  const [email, setEmail] = useState("");
  async function invite() {
    try { await api.members.invite(email); setEmail(""); toast.ok(tx("أُرسلت الدعوة (محاكاة)", "Invitation sent (simulated)")); } catch (x) { toast.err(errorText((x as Error).message, tx)); }
  }
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox code={q.error} />;
  return (
    <>
      <PageHead title={tx("الأعضاء", "Members")} sub={tx("دوران فقط: مدير المنظمة وعضو.", "Two roles only: Organization Admin and Member.")} />
      <DataTable rows={q.data ?? []} rowKey={(m) => m.id} cols={[
        { key: "n", label: tx("الاسم", "Name"), render: (m) => m.name },
        { key: "e", label: tx("البريد", "Email"), render: (m) => <span className="ltr">{m.email}</span> },
        { key: "r", label: tx("الدور", "Role"), render: (m) => <Badge tone={m.role === "admin" ? "accent" : ""}>{m.role === "admin" ? tx("مدير المنظمة", "Organisation admin") : tx("عضو", "Member")}</Badge> },
        { key: "s", label: tx("الحالة", "Status"), render: (m) => m.status === "active" ? tx("نشط", "Active") : tx("مدعو", "Invited") },
        { key: "a", label: "", render: (m) => can("invite_members") && m.role !== "admin" ? <button className="btn ghost sm" onClick={async () => { try { await api.members.remove(m.id); } catch (x) { toast.err(errorText((x as Error).message, tx)); } }}>{tx("إزالة", "Remove")}</button> : null },
      ]} />
      {can("invite_members") ? (
        <Card style={{ marginTop: 16 }}><div className="filters" style={{ marginBottom: 0 }}>
          <input aria-label={tx("بريد العضو", "Member email")} type="email" dir="ltr" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Btn onClick={invite}>{tx("دعوة", "Invite")}</Btn></div></Card>
      ) : <p className="small muted" style={{ marginTop: 12 }}>{tx("يدعو الأعضاء من لديه الصلاحية فقط.", "Only people with permission can invite members.")}</p>}
    </>
  );
}

"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "../../../api/client";
import { ScopeDraft } from "../../../components/AiDemo";
import { Btn, Card, DataTable, Empty, ErrorBox, Field, Loading, Modal, PageHead, QuoteBadge, useToast } from "../../../components/ui";
import { serviceBySlug } from "../../../lib/data/services";
import { errorText, useApi } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";
import type { Quote } from "../../../lib/types";

export default function Requests() {
  const { tx, l, fmtMoney, fmtDate } = useLang();
  const toast = useToast();
  const sp = useSearchParams();
  const status = sp.get("status") ?? "";
  const q = useApi(() => api.admin.quotes());
  const [sel, setSel] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const [scope, setScope] = useState("");
  const [note, setNote] = useState("");
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox code={q.error} />;
  const rows = (q.data ?? []).filter((x) => !status || (status === "pending" ? x.status === "pending" || x.status === "negotiating" : x.status === status));
  const cur: Quote | undefined = (q.data ?? []).find((x) => x.id === sel);
  async function act(action: "revise" | "approve" | "reject" | "expire") {
    try {
      await api.admin.quoteAction(sel!, { action, price: price ? Number(price) : undefined, scope: scope || undefined, note: note || undefined });
      toast.ok(tx("تم التنفيذ", "Done"));
      setPrice(""); setScope(""); setNote("");
    } catch (x) { toast.err(errorText((x as Error).message, tx)); }
  }
  return (
    <>
      <PageHead title={tx("الطلبات وعروض الأسعار", "Requests and quotations")} />
      {rows.length === 0 ? <Empty title={tx("لا توجد طلبات بعد", "No requests yet")} /> : (
        <DataTable rows={rows} rowKey={(x) => x.id} cols={[
          { key: "i", label: "ID", render: (x) => <span className="ltr">{x.id}</span> },
          { key: "o", label: tx("العميل", "Customer"), render: (x) => x.ownerName },
          { key: "s", label: tx("الخدمة", "Service"), render: (x) => serviceBySlug(x.serviceSlug) ? l(serviceBySlug(x.serviceSlug)!.title) : x.serviceSlug },
          { key: "p", label: tx("السعر", "Price"), render: (x) => fmtMoney(x.revisions[x.revisions.length - 1]?.price ?? x.estimate) },
          { key: "st", label: tx("الحالة", "Status"), render: (x) => <QuoteBadge s={x.status} /> },
          { key: "a", label: "", render: (x) => <Btn size="sm" variant="line" onClick={() => setSel(x.id)}>{tx("إدارة", "Manage")}</Btn> },
        ]} />)}
      {cur && (
        <Modal title={`${cur.id} · ${cur.ownerName}`} onClose={() => setSel(null)}>
          <p className="small muted">{tx("الاحتياج:", "Needs:")} {cur.needs}</p>
          <ol className="timeline">{cur.revisions.map((r) => <li key={r.no}>#{r.no} {r.by} · {fmtDate(r.date)} · <b>{fmtMoney(r.price)}</b> — {r.scope}</li>)}</ol>
          <div className="stack">
            <Field label={tx("سعر جديد (ريال)", "New price (SAR)")} htmlFor="ap"><input id="ap" dir="ltr" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
            <ScopeDraft needs={cur.needs} onFill={setScope} />
            <Field label={tx("النطاق", "Scope")} htmlFor="as"><textarea id="as" rows={2} value={scope} onChange={(e) => setScope(e.target.value)} /></Field>
            <Field label={tx("ملاحظة", "Note")} htmlFor="an"><input id="an" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
            <div className="row"><Btn size="sm" variant="line" onClick={() => act("revise")}>{tx("مراجعة العرض", "Revise offer")}</Btn><Btn size="sm" onClick={() => act("approve")}>{tx("اعتماد", "Approve")}</Btn><Btn size="sm" variant="danger" onClick={() => act("reject")}>{tx("رفض", "Reject")}</Btn><Btn size="sm" variant="ghost" onClick={() => act("expire")}>{tx("إنهاء الصلاحية", "Expire")}</Btn></div>
          </div>
          <Card style={{ marginTop: 12 }}><b>{tx("الرسائل", "Messages")}</b>{cur.messages.length === 0 ? <p className="muted small">{tx("لا توجد رسائل بعد", "No messages yet")}</p> : cur.messages.map((m) => <p key={m.id} className="small"><b>{m.by}</b>: {m.text}</p>)}</Card>
        </Modal>)}
    </>
  );
}

"use client";

import { useState } from "react";
import { api } from "../../../../../api/client";
import { Badge, Btn, Card, Empty, ErrorBox, Field, Loading, Notice, QuoteBadge, useToast } from "../../../../../components/ui";
import { serviceBySlug } from "../../../../../lib/data/services";
import { errorText, useApi } from "../../../../../lib/hooks";
import { useLang } from "../../../../../lib/lang";

export function QuoteView({ id }: { id: string }) {
  const { tx, l, fmtMoney, fmtDate } = useLang();
  const toast = useToast();
  const q = useApi(() => api.quotes.get(id), [id]);
  const [text, setText] = useState("");
  const [price, setPrice] = useState("");
  const [err, setErr] = useState("");
  if (q.loading) return <div className="container section"><Loading /></div>;
  if (q.error) return <div className="container section"><ErrorBox code={q.error} /></div>;
  const quote = q.data;
  if (!quote) return <div className="container section"><Empty title={tx("عرض السعر غير موجود", "Quotation not found")} /></div>;
  const svc = serviceBySlug(quote.serviceSlug);
  const last = quote.revisions[quote.revisions.length - 1];
  const open = quote.status === "pending" || quote.status === "negotiating";

  async function act(input: Parameters<typeof api.quotes.respond>[1], ok: string) {
    setErr("");
    try {
      await api.quotes.respond(id, input);
      toast.ok(ok);
      setText("");
      setPrice("");
    } catch (x) {
      setErr((x as Error).message);
    }
  }
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 900 }}>
        <div className="row between">
          <h1 style={{ fontSize: "1.8rem" }}>{svc ? l(svc.title) : quote.serviceSlug} <span className="ltr muted small">{quote.id}</span></h1>
          <QuoteBadge s={quote.status} />
        </div>
        {err && <Notice tone="err">{errorText(err, tx)}</Notice>}
        <div className="grid g2" style={{ marginTop: 14 }}>
          <Card>
            <h3>{tx("العرض الحالي", "Current offer")}</h3>
            {last ? (<><p className="price">{fmtMoney(last.price)}</p><p>{last.scope}</p></>) : <p className="muted">{tx("لم يُرسل بعد. التقدير الأولي:", "Not submitted yet. Preliminary estimate:")} {fmtMoney(quote.estimate)}</p>}
            <p className="small muted">{tx("احتياجاتك:", "Your needs:")} {quote.needs}</p>
            {quote.status === "draft" && <Btn onClick={async () => { await api.quotes.submitDraft(id); toast.ok(tx("وصلنا طلبك. تابع حالته من هذه الصفحة.", "We got your request. Follow its status on this page.")); }}>{tx("أرسل الطلب", "Submit request")}</Btn>}
            {quote.status === "approved" && !quote.paid && (
              <><Notice tone="ok">{tx("تمت الموافقة. تقدر الآن تكمل الشراء التجريبي.", "Approved. You can now complete the simulated purchase.")}</Notice><Btn href={`/account/checkout/?kind=custom&item=${quote.id}`}>{tx("المتابعة إلى الدفع", "Continue to checkout")}</Btn></>
            )}
            {quote.paid && <Badge tone="ok">{tx("تم الدفع (محاكاة)", "Paid (simulated)")}</Badge>}
            {quote.status === "rejected" && <Notice>{tx("تم رفض هذا العرض.", "This quotation was rejected.")}</Notice>}
            {quote.status === "expired" && <Notice>{tx("انتهت صلاحية هذا العرض. أنشئ طلبًا جديدًا.", "This quotation has expired. Create a new request.")}</Notice>}
          </Card>
          <Card>
            <h3>{tx("سجل المراجعات", "Revision history")}</h3>
            <ol className="timeline">
              {quote.revisions.map((r) => (
                <li key={r.no}><b>#{r.no}</b> {r.by === "platform" ? tx("المنصة", "Platform") : tx("أنت", "You")} · {fmtDate(r.date)}<br /><b>{fmtMoney(r.price)}</b> — {r.scope}{r.note && <><br /><span className="muted small">{r.note}</span></>}</li>
              ))}
            </ol>
          </Card>
        </div>
        {open && (
          <Card style={{ marginTop: 18 }}>
            <h3>{tx("ردّك", "Your response")}</h3>
            <div className="row">
              <Btn onClick={() => act({ action: "accept" }, tx("تمت الموافقة", "Approved"))}>{tx("موافقة", "Approve")}</Btn>
              <Btn variant="danger" onClick={() => act({ action: "reject" }, tx("تم الرفض", "Rejected"))}>{tx("رفض", "Reject")}</Btn>
            </div>
            <div className="grid g2" style={{ marginTop: 14 }}>
              <Field label={tx("سعر مقترح (ريال)", "Proposed price (SAR)")} htmlFor="pr"><input id="pr" inputMode="numeric" dir="ltr" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
              <div style={{ alignSelf: "end" }}><Btn variant="line" onClick={() => act({ action: "counter", price: Number(price), text }, tx("أُرسل العرض المضاد", "Counter-offer sent"))}>{tx("اقترح سعرًا", "Propose a price")}</Btn></div>
            </div>
          </Card>
        )}
        <Card style={{ marginTop: 18 }}>
          <h3>{tx("المراسلات (محاكاة)", "Correspondence (simulated)")}</h3>
          <div className="stack">
            {quote.messages.length === 0 && <p className="muted">{tx("لا رسائل بعد.", "No messages yet.")}</p>}
            {quote.messages.map((m) => <div key={m.id} className={`bubble ${m.by === "customer" ? "me" : ""}`}><div className="small muted">{m.by === "platform" ? tx("المنصة", "Platform") : tx("أنت", "You")} · {fmtDate(m.date)}</div>{m.text}</div>)}
          </div>
          <Field label={tx("رسالة", "Message")} htmlFor="msg"><textarea id="msg" rows={3} value={text} onChange={(e) => setText(e.target.value)} /></Field>
          <Btn variant="line" onClick={() => text.trim() && act({ action: "message", text }, tx("أُرسلت الرسالة", "Message sent"))}>{tx("إرسال", "Send")}</Btn>
        </Card>
      </div>
    </section>
  );
}

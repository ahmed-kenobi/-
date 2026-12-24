"use client";

import { useState } from "react";
import { Btn, Card, Field, Notice } from "../../../components/ui";
import { useLang } from "../../../lib/lang";

export default function Contact() {
  const { tx } = useLang();
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const er: Record<string, string> = {};
    if (!String(f.get("name") ?? "").trim()) er.name = tx("الاسم مطلوب", "Name is required");
    if (!/^\S+@\S+\.\S+$/.test(String(f.get("email") ?? ""))) er.email = tx("أدخل بريدًا صحيحًا", "Enter a valid email");
    if (String(f.get("msg") ?? "").trim().length < 10) er.msg = tx("اكتب 10 أحرف على الأقل", "Write at least 10 characters");
    setErr(er);
    if (Object.keys(er).length === 0) setSent(true);
  }
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 680 }}>
        <span className="eyebrow">{tx("تواصل معنا", "Contact")}</span>
        <h1 style={{ fontSize: "clamp(2rem,4vw,2.8rem)" }}>{tx("اطلب استشارة", "Request a consultation")}</h1>
        <p className="lead">{tx("اكتب لنا ما تحتاجه. هذا النموذج تجريبي ولا يرسل رسالة فعلية.", "Tell us what you need. This is a demo form and sends no real message.")}</p>
        {sent ? (
          <Notice tone="ok">{tx("وصل طلبك إلى النموذج التجريبي. في النسخة الحقيقية يصلك الرد على بريدك.", "Your request reached the demo form. In the real product you'd get a reply by email.")}</Notice>
        ) : (
          <Card>
            <form onSubmit={submit} noValidate className="stack">
              <Field label={tx("الاسم", "Name")} htmlFor="c-name" error={err.name}><input id="c-name" name="name" autoComplete="name" /></Field>
              <Field label={tx("البريد الإلكتروني", "Email")} htmlFor="c-email" error={err.email}><input id="c-email" name="email" type="email" dir="ltr" autoComplete="email" /></Field>
              <Field label={tx("رسالتك", "Your message")} htmlFor="c-msg" error={err.msg}><textarea id="c-msg" name="msg" rows={5} /></Field>
              <div><Btn type="submit">{tx("أرسل الطلب", "Send request")}</Btn></div>
            </form>
          </Card>
        )}
      </div>
    </section>
  );
}

"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Btn, Card, Field, Loading, Notice } from "../../../components/ui";
import { PACKAGES } from "../../../lib/data/services";
import { uid, update } from "../../../lib/extra";
import { useLang } from "../../../lib/lang";

function Form() {
  const { tx, l } = useLang();
  const sp = useSearchParams();
  const pack = sp.get("subject") === "negotiate" ? PACKAGES.find((p) => p.id === sp.get("item")) : undefined;
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const [state, setState] = useState<"" | "sent" | "bad">("");
  const subjectValue = subject ?? (pack ? `${tx("تفاوض على سعر", "Price negotiation")}: ${l(pack.name)}` : "");
  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || !subjectValue.trim() || body.trim().length < 10) return setState("bad");
    const ok = update((x) => { x.support.unshift({ id: uid("SP"), from: email.trim(), subject: subjectValue.trim(), body: body.trim(), date: new Date().toISOString(), status: "open" }); });
    setState(ok ? "sent" : "bad");
  }
  if (state === "sent") return <Notice tone="ok">{tx("انحفظت التذكرة. هذه نسخة تجريبية، فما يوصلك رد على البريد.", "Your ticket was saved. This is a prototype, so no email reply is sent.")}</Notice>;
  return (
    <Card>
      <form onSubmit={send} noValidate>
        {state === "bad" && <Notice tone="err">{tx("اكتب بريدًا صحيحًا وعنوانًا ووصفًا من 10 أحرف على الأقل.", "Enter a valid email, a subject and at least 10 characters.")}</Notice>}
        <Field label={tx("البريد", "Email")} htmlFor="se"><input id="se" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label={tx("العنوان", "Subject")} htmlFor="ss"><input id="ss" value={subjectValue} onChange={(e) => setSubject(e.target.value)} /></Field>
        <Field label={tx("وش المشكلة؟", "What's the problem?")} htmlFor="sb" hint={tx("لا تكتب كلمات مرور أو مفاتيح.", "Don't include passwords or keys.")}><textarea id="sb" value={body} maxLength={1000} onChange={(e) => setBody(e.target.value)} /></Field>
        <Btn type="submit">{tx("إرسال التذكرة", "Send ticket")}</Btn>
      </form>
    </Card>
  );
}

export default function Page() {
  const { tx } = useLang();
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 640 }}>
        <h1 style={{ fontSize: "2rem" }}>{tx("تذكرة دعم", "Support ticket")}</h1>
        <Suspense fallback={<Loading />}><Form /></Suspense>
      </div>
    </section>
  );
}

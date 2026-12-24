"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../api/client";
import { Btn, Card, Field, Notice, PageHead } from "../../components/ui";
import { errorText } from "../../lib/hooks";
import { useLang } from "../../lib/lang";

export function IntakeForm({ mode }: { mode: "review" | "change" }) {
  const { tx } = useLang();
  const router = useRouter();
  const options = mode === "review"
    ? [["web-application-security-review", tx("مراجعة تطبيق ويب", "Web application review")], ["api-security-review", tx("مراجعة API", "API review")], ["code-security-review", tx("مراجعة كود", "Code review")], ["pre-launch-security-review", tx("مراجعة قبل الإطلاق", "Pre-launch review")]]
    : [["security-change-review", tx("مراجعة تغيير أمني", "Security change review")]];
  const [slug, setSlug] = useState(options[0][0]);
  const [ref, setRef] = useState("");
  const [desc, setDesc] = useState("");
  const [err, setErr] = useState("");
  async function send(e: React.FormEvent) {
    e.preventDefault();
    const needs = `${mode === "change" ? "PR/branch: " : "Target: "}${ref}\n${desc}`;
    if (!ref.trim() || desc.trim().length < 10) return setErr("invalid");
    try {
      const q = await api.quotes.create({ serviceSlug: slug, needs, size: "small", submit: true });
      router.push(`/account/quotes/${q.id}/`);
    } catch (x) { setErr((x as Error).message); }
  }
  return (
    <>
      <PageHead title={mode === "review" ? tx("طلب مراجعة", "Review request") : tx("مراجعة التغييرات", "Change review")} sub={tx("نحوّل طلبك إلى عرض سعر تراجعه وتوافق عليه قبل أي دفع.", "We turn your request into a quotation. You approve it before paying anything.")} />
      <Card style={{ maxWidth: 680 }}>
        {err && <Notice tone="err">{errorText(err, tx)}</Notice>}
        <form onSubmit={send} className="stack" noValidate>
          <Field label={tx("نوع الخدمة", "Service")} htmlFor="sv"><select id="sv" value={slug} onChange={(e) => setSlug(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field>
          <Field label={mode === "review" ? tx("الهدف (رابط أو مستودع)", "Target (URL or repo)") : tx("رابط الـ PR أو الفرع", "PR or branch link")} htmlFor="rf"><input id="rf" dir="ltr" value={ref} onChange={(e) => setRef(e.target.value)} /></Field>
          <Field label={tx("وصف الطلب", "Description")} htmlFor="ds" hint={tx("10 أحرف على الأقل", "At least 10 characters")}><textarea id="ds" rows={5} value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
          <div><Btn type="submit">{tx("إرسال الطلب", "Submit request")}</Btn></div>
        </form>
      </Card>
    </>
  );
}

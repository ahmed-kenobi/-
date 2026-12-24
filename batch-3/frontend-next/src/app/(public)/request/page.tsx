"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api } from "../../../api/client";
import { Btn, Card, Field, Loading, Notice } from "../../../components/ui";
import { SERVICES, serviceBySlug } from "../../../lib/data/services";
import { errorText, useSession } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

type Size = "small" | "medium" | "large";

function Form() {
  const { tx, l, fmtMoney } = useLang();
  const router = useRouter();
  const sp = useSearchParams();
  const { session, loading } = useSession();
  const [slug, setSlug] = useState(sp.get("service") ?? SERVICES[0].slug);
  const [size, setSize] = useState<Size>("medium");
  const [needs, setNeeds] = useState("");
  const [est, setEst] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const svc = serviceBySlug(slug);
  useEffect(() => {
    api.estimate(slug, size).then(setEst);
  }, [slug, size]);
  useEffect(() => {
    if (!loading && (!session || !session.mfaPassed)) router.replace("/login/");
  }, [loading, session, router]);
  if (loading || !session) return <Loading />;
  async function send(submit: boolean) {
    if (needs.trim().length < 10) return setErr("invalid");
    try {
      const q = await api.quotes.create({ serviceSlug: slug, needs, size, submit });
      router.push(`/account/quotes/${q.id}/`);
    } catch (x) {
      setErr((x as Error).message);
    }
  }
  return (
    <Card>
      {err && <Notice tone="err">{errorText(err, tx)}</Notice>}
      <div className="stack">
        <Field label={tx("الخدمة", "Service")} htmlFor="svc">
          <select id="svc" value={slug} onChange={(e) => setSlug(e.target.value)}>{SERVICES.map((s) => <option key={s.slug} value={s.slug}>{l(s.title)}</option>)}</select>
        </Field>
        <Field label={tx("حجم النطاق", "Scope size")} htmlFor="sz">
          <select id="sz" value={size} onChange={(e) => setSize(e.target.value as Size)}>
            <option value="small">{tx("صغير", "Small")}</option><option value="medium">{tx("متوسط", "Medium")}</option><option value="large">{tx("كبير", "Large")}</option>
          </select>
        </Field>
        <Field label={tx("احتياجاتك", "Your needs")} htmlFor="nd" hint={tx("10 أحرف على الأقل", "At least 10 characters")}><textarea id="nd" rows={5} value={needs} onChange={(e) => setNeeds(e.target.value)} /></Field>
        <Notice tone="info">
          {tx("التقدير الأولي", "Preliminary estimate")}: <b>{est == null ? "…" : fmtMoney(est)}</b>. {tx("هذا تقدير تجريبي غير ملزم. السعر النهائي يظهر في عرض السعر بعد مراجعة النطاق.", "This is a non-binding demo estimate. The final price appears in the quotation after scope review.")}
          {svc?.model === "one_time" && <> {tx("هذه خدمة بنطاق ثابت.", "This is a fixed-scope service.")}</>}
        </Notice>
        <div className="row">
          <Btn onClick={() => send(true)}>{tx("أرسل الطلب", "Submit request")}</Btn>
          <Btn variant="line" onClick={() => send(false)}>{tx("احفظ كمسودة", "Save as draft")}</Btn>
        </div>
      </div>
    </Card>
  );
}

export default function Request() {
  const { tx } = useLang();
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 720 }}>
        <h1 style={{ fontSize: "2rem" }}>{tx("طلب خدمة", "Request a service")}</h1>
        <Suspense fallback={<Loading />}><Form /></Suspense>
      </div>
    </section>
  );
}

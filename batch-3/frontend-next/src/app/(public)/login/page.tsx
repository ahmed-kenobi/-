"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../api/client";
import { Btn, Card, Field, Notice } from "../../../components/ui";
import { errorText } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

export default function Login() {
  const { tx } = useLang();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !pw) return setErr("invalid");
    setBusy(true);
    setErr("");
    try {
      const r = await api.auth.login(email, pw);
      router.push(r.mfaRequired ? "/mfa/" : "/app/");
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const demos = [
    ["company@demo.test", tx("مدير منظمة (نشط)", "Organisation admin (active)")],
    ["member@demo.test", tx("عضو (نشط)", "Member (active)")],
    ["pending@demo.test", tx("شركة بطلب قيد المراجعة", "Company with a pending request")],
    ["dev@demo.test", tx("مطور", "Developer")],
    ["admin@demo.test", tx("مدير المنصة", "Platform admin")],
  ];
  return (
    <div className="auth-wrap">
      <Card className="auth-card">
        <h1 style={{ fontSize: "1.7rem" }}>{tx("تسجيل الدخول", "Sign in")}</h1>
        {err && <Notice tone="err">{errorText(err, tx)}</Notice>}
        <form onSubmit={submit} className="stack" noValidate>
          <Field label={tx("البريد الإلكتروني", "Email")} htmlFor="email"><input id="email" type="email" dir="ltr" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label={tx("كلمة المرور", "Password")} htmlFor="pw"><input id="pw" type="password" dir="ltr" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
          <Btn type="submit" disabled={busy}>{tx("دخول", "Sign in")}</Btn>
        </form>
        <p className="small" style={{ marginTop: 14 }}>{tx("ليس لديك حساب؟", "No account?")} <Link href="/register/">{tx("إنشاء حساب", "Create an account")}</Link></p>
        <Notice tone="info">
          <b>{tx("حسابات تجريبية", "Demo accounts")}</b>: {tx("أي كلمة مرور، ورمز التحقق", "any password, and the verification code")} <span className="ltr">123456</span>
          <ul style={{ margin: "8px 0 0", paddingInlineStart: 18 }}>
            {demos.map(([e, d]) => (
              <li key={e}><button type="button" className="btn ghost sm" onClick={() => { setEmail(e); setPw("demo-password"); }}><span className="ltr">{e}</span></button> {d}</li>
            ))}
          </ul>
        </Notice>
      </Card>
    </div>
  );
}

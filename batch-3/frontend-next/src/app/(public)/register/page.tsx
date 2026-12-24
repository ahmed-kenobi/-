"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../api/client";
import { Btn, Card, Field, Notice } from "../../../components/ui";
import { errorText } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

export default function Register() {
  const { tx } = useLang();
  const router = useRouter();
  const [v, setV] = useState({ name: "", email: "", pw: "" });
  const [err, setErr] = useState("");
  const [fe, setFe] = useState<Record<string, string>>({});
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!v.name.trim()) er.name = tx("الاسم مطلوب", "Name is required");
    if (!/^\S+@\S+\.\S+$/.test(v.email)) er.email = tx("أدخل بريدًا صحيحًا", "Enter a valid email");
    if (v.pw.length < 8) er.pw = tx("8 أحرف على الأقل", "At least 8 characters");
    setFe(er);
    if (Object.keys(er).length) return;
    try {
      await api.auth.register(v.name, v.email, v.pw);
      router.push("/mfa/");
    } catch (x) {
      setErr((x as Error).message);
    }
  }
  return (
    <div className="auth-wrap">
      <Card className="auth-card">
        <h1 style={{ fontSize: "1.7rem" }}>{tx("إنشاء حساب", "Create an account")}</h1>
        {err && <Notice tone="err">{errorText(err, tx)}</Notice>}
        <form onSubmit={submit} className="stack" noValidate>
          <Field label={tx("الاسم", "Name")} htmlFor="n" error={fe.name}><input id="n" autoComplete="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
          <Field label={tx("البريد الإلكتروني", "Email")} htmlFor="e" error={fe.email}><input id="e" type="email" dir="ltr" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
          <Field label={tx("كلمة المرور", "Password")} htmlFor="p" hint={tx("هذه نسخة تجريبية، فلا تستخدم كلمة مرورك الحقيقية.", "This is a prototype. Don't use your real password.")} error={fe.pw}><input id="p" type="password" dir="ltr" autoComplete="new-password" value={v.pw} onChange={(e) => setV({ ...v, pw: e.target.value })} /></Field>
          <Btn type="submit">{tx("إنشاء الحساب", "Create account")}</Btn>
        </form>
        <p className="small" style={{ marginTop: 14 }}>{tx("لديك حساب؟", "Have an account?")} <Link href="/login/">{tx("تسجيل الدخول", "Sign in")}</Link></p>
      </Card>
    </div>
  );
}

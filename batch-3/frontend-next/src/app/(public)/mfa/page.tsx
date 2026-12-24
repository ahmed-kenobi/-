"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../api/client";
import { homeFor } from "../../../components/PublicShell";
import { Btn, Card, Field, Notice } from "../../../components/ui";
import { errorText } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

export default function Mfa() {
  const { tx } = useLang();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const s = await api.auth.verifyMfa(code.trim());
      router.push(s.onboarded ? homeFor(s.workspace) : "/onboarding/");
    } catch (x) {
      setErr((x as Error).message);
    }
  }
  return (
    <div className="auth-wrap">
      <Card className="auth-card">
        <h1 style={{ fontSize: "1.7rem" }}>{tx("التحقق بخطوتين", "Two-step verification")}</h1>
        <p className="muted">{tx("أدخل رمز التحقق المكوّن من 6 أرقام.", "Enter the 6-digit verification code.")}</p>
        <Notice tone="info">{tx("محاكاة: الرمز التجريبي هو", "Simulation: the demo code is")} <b className="ltr">123456</b></Notice>
        {err && <Notice tone="err">{errorText(err, tx)}</Notice>}
        <form onSubmit={submit} className="stack" noValidate>
          <Field label={tx("رمز التحقق", "Verification code")} htmlFor="code"><input id="code" inputMode="numeric" autoComplete="one-time-code" dir="ltr" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} /></Field>
          <Btn type="submit">{tx("تحقق", "Verify")}</Btn>
        </form>
      </Card>
    </div>
  );
}

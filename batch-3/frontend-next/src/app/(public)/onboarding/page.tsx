"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../api/client";
import { homeFor } from "../../../components/PublicShell";
import { Btn, Card, Field, Notice } from "../../../components/ui";
import { errorText } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

export default function Onboarding() {
  const { tx } = useLang();
  const router = useRouter();
  const [kind, setKind] = useState<"company" | "developer">("company");
  const [org, setOrg] = useState("");
  const [size, setSize] = useState("1-10");
  const [stack, setStack] = useState("");
  const [err, setErr] = useState("");
  async function go(e: React.FormEvent) {
    e.preventDefault();
    if (kind === "company" && !org.trim()) return setErr("invalid");
    try {
      const s = await api.auth.completeOnboarding({ workspace: kind, orgName: org, teamSize: size, stack });
      router.push(homeFor(s.workspace));
    } catch (x) {
      setErr((x as Error).message);
    }
  }
  return (
    <div className="auth-wrap">
      <Card className="auth-card" style={{ width: "min(560px, 100% - 32px)" }}>
        <h1 style={{ fontSize: "1.7rem" }}>{tx("كيف ستستخدم SECURY؟", "How will you use SECURY?")}</h1>
        {err && <Notice tone="err">{errorText(err, tx)}</Notice>}
        <form onSubmit={go} className="stack" noValidate>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="stack">
            <legend className="sr">{tx("نوع مساحة العمل", "Workspace type")}</legend>
            <label className="choice"><input type="radio" name="k" checked={kind === "company"} onChange={() => setKind("company")} /><span><b>{tx("شركة", "Company")}</b><br /><span className="muted small">{tx("منظمة بعدة مشاريع وأعضاء", "An organisation with projects and members")}</span></span></label>
            <label className="choice"><input type="radio" name="k" checked={kind === "developer"} onChange={() => setKind("developer")} /><span><b>{tx("مطور", "Developer")}</b><br /><span className="muted small">{tx("مراجعات ونتائج وإعادة اختبار", "Reviews, findings and retests")}</span></span></label>
          </fieldset>
          {kind === "company" ? (
            <>
              <Field label={tx("اسم الشركة", "Company name")} htmlFor="o"><input id="o" value={org} onChange={(e) => setOrg(e.target.value)} /></Field>
              <Field label={tx("حجم الفريق", "Team size")} htmlFor="s">
                <select id="s" value={size} onChange={(e) => setSize(e.target.value)}><option>1-10</option><option>11-50</option><option>51-200</option><option>200+</option></select>
              </Field>
            </>
          ) : (
            <Field label={tx("التقنيات الرئيسية", "Main stack")} htmlFor="st"><input id="st" dir="ltr" placeholder="Next.js, Django, AWS" value={stack} onChange={(e) => setStack(e.target.value)} /></Field>
          )}
          <Btn type="submit">{tx("متابعة", "Continue")}</Btn>
        </form>
      </Card>
    </div>
  );
}

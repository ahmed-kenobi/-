"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { explainDemo, prioritizeDemo, scopeDemo, summaryDemo } from "../lib/aiDemo";
import { useLang } from "../lib/lang";
import type { Finding } from "../lib/types";
import { Btn, Notice, SevBadge } from "./ui";

function DemoTag() {
  const { tx } = useLang();
  return <span className="ai-demo-tag"><Sparkles size={13} aria-hidden="true" /> {tx("عرض تجريبي: رد جاهز بدون ذكاء اصطناعي حقيقي", "Demo: canned reply, no real AI")}</span>;
}

/** ملخص وترتيب أولويات لقائمة النتائج. الترتيب اقتراح فقط. */
export function FindingsAiTools({ rows }: { rows: Finding[] }) {
  const { tx, l } = useLang();
  const [mode, setMode] = useState<"" | "summary" | "order">("");
  if (rows.length === 0) return null;
  const ordered = prioritizeDemo(rows);
  return (
    <div className="ai-tools">
      <div className="row">
        <Btn size="sm" variant="line" onClick={() => setMode(mode === "summary" ? "" : "summary")}><Sparkles size={15} aria-hidden="true" /> {tx("ملخص تنفيذي", "Executive summary")}</Btn>
        <Btn size="sm" variant="line" onClick={() => setMode(mode === "order" ? "" : "order")}><Sparkles size={15} aria-hidden="true" /> {tx("اقترح ترتيب الإصلاح", "Suggest fix order")}</Btn>
      </div>
      {mode === "summary" && <div className="ai-draft"><DemoTag /><p>{summaryDemo(rows, tx)}</p><p className="small muted">{tx("مسودة: يراجعها الموظف قبل أن تظهر للعميل.", "Draft: staff review it before the client sees it.")}</p></div>}
      {mode === "order" && (
        <div className="ai-draft"><DemoTag /><p className="small muted">{tx("اقتراح فقط. القرار للموظف.", "A suggestion only. Staff decide.")}</p>
          <ol>{ordered.map((f) => <li key={f.id}><SevBadge s={f.severity} /> {l(f.title)}</li>)}</ol></div>)}
    </div>
  );
}

/** شرح نتيجة واحدة بلغة بسيطة. */
export function FindingExplain({ f }: { f: Finding }) {
  const { tx, l } = useLang();
  const [show, setShow] = useState(false);
  const d = explainDemo(f, l, tx);
  return (
    <div style={{ marginTop: 14 }}>
      <Btn size="sm" variant="line" onClick={() => setShow(!show)}><Sparkles size={15} aria-hidden="true" /> {tx("اشرحها بلغة بسيطة", "Explain in plain words")}</Btn>
      {show && <div className="ai-draft"><DemoTag /><p>{d.text}</p><ol>{d.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        <p className="small muted">{tx("مسودة: تُعتمد من الموظف قبل ما يشوفها العميل.", "Draft: approved by staff before the client sees it.")}</p></div>}
    </div>
  );
}

/** مسودة نطاق لعرض سعر. تعبئ حقل النطاق ولا ترسل شيئًا. */
export function ScopeDraft({ needs, onFill }: { needs: string; onFill: (s: string) => void }) {
  const { tx } = useLang();
  return (
    <div>
      <Btn size="sm" variant="line" onClick={() => onFill(scopeDemo(needs, tx))}><Sparkles size={15} aria-hidden="true" /> {tx("اقترح نطاق العمل", "Draft scope")}</Btn>
      <Notice tone="info">{tx("عرض تجريبي: يعبئ حقل النطاق بنص جاهز. راجعه قبل إرسال العرض. لا يذكر سعرًا.", "Demo: fills the scope field with canned text. Review before sending. It states no price.")}</Notice>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bot, Send, X } from "lucide-react";
import { aiChat, aiEnabled, type ChatMsg } from "../lib/ai";
import { useSession } from "../lib/hooks";
import { useLang } from "../lib/lang";

const ERR: Record<string, [string, string]> = {
  e_ai_off: ["الذكاء الاصطناعي غير مفعّل في الخادم.", "AI is not enabled on the server."],
  e_ai_busy: ["الخدمة مشغولة أو وصلت للحد المجاني. جرّب بعد قليل.", "The assistant is busy or the free limit was reached. Try again shortly."],
  e_ai_bad: ["تعذّر الحصول على رد صالح. جرّب مرة ثانية.", "Could not get a valid reply. Try again."],
  e_net: ["تعذّر الاتصال بالخادم.", "Cannot reach the server."],
};

export function AiAssistant() {
  const { tx, lang } = useLang();
  const { session, loading } = useSession();
  const [ok, setOk] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState<(ChatMsg & { bad?: boolean })[]>([]);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { aiEnabled().then(setOk); }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [msgs, open]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  // غير المشترك فقط. ولو الذكاء الاصطناعي مقفل نعرض التذكرة مباشرة
  if (loading || (session?.mfaPassed && session.accountState === "active")) return null;
  const asked = msgs.some((m) => m.role === "assistant");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    const history: ChatMsg[] = [...msgs.filter((m) => !m.bad), { role: "user", text: q }];
    setMsgs([...msgs, { role: "user", text: q }]);
    setText(""); setBusy(true);
    try {
      const reply = await aiChat(history, lang);
      setMsgs((m) => [...m, { role: "assistant", text: reply }]);
    } catch (x) {
      const pair = ERR[(x as Error).message];
      setMsgs((m) => [...m, { role: "assistant", text: pair ? tx(pair[0], pair[1]) : tx("حدث خطأ. جرّب مرة ثانية.", "Something went wrong. Try again."), bad: true }]);
    } finally { setBusy(false); }
  }

  if (!open) {
    return (
      <button className="btn ai-open" onClick={() => setOpen(true)}>
        <Bot size={18} aria-hidden="true" /> {tx("اسأل المساعد", "Ask the assistant")}
      </button>
    );
  }
  return (
    <section className="ai-box" aria-label={tx("مساعد securey", "securey assistant")}>
      <div className="row between">
        <b>{tx("مساعد securey", "securey assistant")}</b>
        <button className="btn ghost icon-btn" onClick={() => setOpen(false)} aria-label={tx("إغلاق", "Close")}><X size={18} /></button>
      </div>
      <p className="small muted">{tx("مساعد آلي يجيب عن الخدمات فقط. لا تكتب كلمات مرور أو أسرارًا.", "An automated assistant for our services only. Never type passwords or secrets.")}</p>
      <div className="ai-log" ref={log} role="log" aria-live="polite">
        <div className="ai-msg assistant">{!ok ? tx("المساعد الآلي غير متاح الآن. أرسل تذكرة دعم.", "The assistant is unavailable right now. Send a support ticket.") : tx("أهلًا! قل لي عن موقعك أو نشاطك، وأقترح لك الخدمة المناسبة.", "Hi! Tell me about your site or business and I'll suggest a service.")}</div>
        {msgs.map((m, i) => <div key={i} className={`ai-msg ${m.role}${m.bad ? " bad" : ""}`}>{m.text}</div>)}
        {busy && <div className="ai-msg assistant">…</div>}
      </div>
      {(asked || !ok) && (
        <p className="small"><Link href="/support/" onClick={() => setOpen(false)}>{tx("ما انحلت مشكلتك؟ أرسل تذكرة دعم", "Not solved? Send a support ticket")}</Link></p>
      )}
      {ok && <form className="ai-form" onSubmit={send}>
        <input ref={input} value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder={tx("اكتب سؤالك", "Type your question")} aria-label={tx("اكتب سؤالك", "Type your question")} />
        <button className="btn sm" type="submit" disabled={busy} aria-label={tx("إرسال", "Send")}><Send size={16} aria-hidden="true" /></button>
      </form>}
    </section>
  );
}

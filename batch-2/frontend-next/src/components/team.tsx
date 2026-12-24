"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, SlidersHorizontal, Trophy } from "lucide-react";
import { api } from "../api/client";
import { getDb } from "../api/mockDb";
import { Badge, Btn, Card, DataTable, Empty, Field, Loading, Notice, PageHead, SevBadge, Stat, useToast } from "./ui";
import { uid, update, useExtra, type Meeting, type NoteKind, type Profile } from "../lib/extra";
import { useApi, useDataVersion, useSession } from "../lib/hooks";
import { useLang } from "../lib/lang";
import type { Severity } from "../lib/types";

const RANK: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };
const WEEK = 7 * 864e5;

export function Avatar({ name, email, large }: { name: string; email: string; large?: boolean }) {
  const src = useExtra().profiles[email]?.avatar;
  const cls = `avatar ${large ? "lg" : ""}`;
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img className={cls} src={src} alt="" /> : <span className={cls} aria-hidden="true">{name.trim().charAt(0)}</span>;
}

function OwnerOnly({ children }: { children: React.ReactNode }) {
  const { tx } = useLang();
  const { session } = useSession();
  if (session?.orgRole !== "admin") return <Notice tone="err">{tx("هذه الصفحة لمدير الشركة فقط.", "This page is for the company owner only.")}</Notice>;
  return <>{children}</>;
}

/* ---------- لوحة قابلة للتخصيص ---------- */
export interface Widget { id: string; title: string; node: React.ReactNode }

export function Dashboard({ widgets }: { widgets: Widget[] }) {
  const { tx } = useLang();
  const { session } = useSession();
  const email = session?.email ?? "";
  const prof: Profile = useExtra().profiles[email] ?? {};
  const [edit, setEdit] = useState(false);
  const order = prof.order ?? [];
  const pos = (id: string) => { const i = order.indexOf(id); return i < 0 ? order.length + widgets.findIndex((w) => w.id === id) : i; };
  const sorted = [...widgets].sort((a, b) => pos(a.id) - pos(b.id));
  const hidden = prof.hidden ?? [];
  const save = (p: Partial<Profile>) => update((e) => { e.profiles[email] = { ...e.profiles[email], ...p }; });
  function move(i: number, d: -1 | 1) {
    const ids = sorted.map((w) => w.id);
    [ids[i], ids[i + d]] = [ids[i + d], ids[i]];
    save({ order: ids });
  }
  return (
    <>
      <div className="row" style={{ justifyContent: "flex-end", marginBottom: 12 }}>
        <Btn variant="line" size="sm" onClick={() => setEdit(!edit)}><SlidersHorizontal size={16} aria-hidden="true" />{edit ? tx("تم", "Done") : tx("تخصيص اللوحة", "Customise dashboard")}</Btn>
      </div>
      {sorted.map((w, i) => {
        const off = hidden.includes(w.id);
        if (off && !edit) return null;
        return (
          <section key={w.id} style={{ marginBottom: 18, opacity: off ? 0.45 : 1 }}>
            {edit && (
              <div className="row" style={{ marginBottom: 6 }}>
                <b className="grow">{w.title}</b>
                <button className="btn line sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label={tx("تحريك لأعلى", "Move up")}><ArrowUp size={16} /></button>
                <button className="btn line sm" disabled={i === sorted.length - 1} onClick={() => move(i, 1)} aria-label={tx("تحريك لأسفل", "Move down")}><ArrowDown size={16} /></button>
                <button className="btn line sm" onClick={() => save({ hidden: off ? hidden.filter((x) => x !== w.id) : [...hidden, w.id] })} aria-label={off ? tx("إظهار", "Show") : tx("إخفاء", "Hide")}>{off ? <Eye size={16} /> : <EyeOff size={16} />}</button>
              </div>
            )}
            {w.node}
          </section>
        );
      })}
    </>
  );
}

/* ---------- أداء الفريق ---------- */
function useTeam() {
  const members = useApi(() => api.members.list());
  const tasks = useApi(() => api.tasks.list());
  const findings = useApi(() => api.findings.list());
  const { doneAt, teams } = useExtra();
  const [now] = useState(() => Date.now());
  const rows = (members.data ?? []).filter((m) => m.role === "member").map((m) => {
    const mine = (tasks.data ?? []).filter((t) => t.assignee === m.name);
    const done = mine.filter((t) => t.status === "done");
    const linked = new Set(mine.map((t) => t.findingId).filter(Boolean));
    return {
      ...m,
      team: teams[m.email] ?? "tech",
      total: mine.length,
      done: done.length,
      week: done.filter((t) => doneAt[t.id] && now - new Date(doneAt[t.id]).getTime() < WEEK).length,
      vulns: (findings.data ?? []).filter((f) => linked.has(f.id)).length,
      rate: mine.length ? Math.round((done.length / mine.length) * 100) : 0,
    };
  }).sort((a, b) => b.done - a.done || b.rate - a.rate);
  const top = [...rows].sort((a, b) => b.week - a.week)[0];
  return { rows, top: top && top.week > 0 ? top : undefined, loading: members.loading || tasks.loading || findings.loading, findings: findings.data ?? [], tasks: tasks.data ?? [] };
}

export function Leaderboard() {
  const { tx } = useLang();
  const { session } = useSession();
  const { rows, top, loading } = useTeam();
  if (loading) return <Loading />;
  const mine = rows.findIndex((r) => r.email === session?.email);
  return (
    <Card>
      <h3>{tx("ترتيب الموظفين", "Leaderboard")}</h3>
      <p className="row"><Trophy size={20} aria-hidden="true" />{tx("أفضل موظف هذا الأسبوع:", "Top of the week:")} <b>{top ? top.name : tx("ما أحد أنجز مهمة هذا الأسبوع", "No tasks completed this week")}</b></p>
      {mine >= 0 && <p className="muted">{tx("ترتيبك", "Your rank")}: {mine + 1} / {rows.length}</p>}
      {rows.map((r, i) => (
        <div key={r.id} className="row-item">
          <span className="row"><b>{i + 1}</b><Avatar name={r.name} email={r.email} />{r.name}{top?.id === r.id && <Badge tone="amber">{tx("الأفضل هذا الأسبوع", "Top of the week")}</Badge>}</span>
          <span className="muted small">{tx("مهام منجزة", "Tasks done")}: {r.done}</span>
        </div>
      ))}
    </Card>
  );
}

export function Performance() {
  const { tx } = useLang();
  const { rows, loading, findings } = useTeam();
  if (loading) return <Loading />;
  const open = findings.filter((f) => f.status === "open" || f.status === "in_progress");
  return (
    <Card>
      <h3>{tx("أداء الموظفين", "Employee performance")}</h3>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat n={findings.length} label={tx("ثغرات مسجلة", "Recorded vulnerabilities")} href="/app/risks/" />
        <Stat n={open.length} label={tx("مفتوحة حاليًا", "Currently open")} href="/app/risks/?status=open" tone="warn" />
        <Stat n={open.filter((f) => f.severity === "critical").length} label={tx("حرجة مفتوحة", "Open critical")} href="/app/risks/?severity=critical" tone="crit" />
      </div>
      <DataTable rows={rows} rowKey={(r) => r.id} cols={[
        { key: "n", label: tx("الموظف", "Employee"), render: (r) => r.name },
        { key: "t", label: tx("الفريق", "Team"), render: (r) => r.team === "cyber" ? tx("الأمن السيبراني", "Cybersecurity") : tx("التقني", "Tech") },
        { key: "v", label: tx("ثغرات بمهامه", "Vulnerabilities in tasks"), render: (r) => r.vulns },
        { key: "d", label: tx("المهام المنجزة", "Tasks done"), render: (r) => `${r.done} / ${r.total}` },
        { key: "p", label: tx("نسبة الإنجاز", "Completion rate"), render: (r) => r.total ? `${r.rate}%` : "—" },
      ]} />
      <p className="small muted">{tx("نسبة الإنجاز حساب مباشر من المهام، وليست تقييمًا بالذكاء الاصطناعي. الحكم على الأداء للمدير.", "The completion rate is calculated from tasks. It is not an AI rating; judging performance is up to the manager.")}</p>
    </Card>
  );
}

export function SeverityTasks() {
  const { tx, l } = useLang();
  const { session } = useSession();
  const { tasks, findings, loading } = useTeam();
  const [all, setAll] = useState(false);
  if (loading) return <Loading />;
  const find = (id?: string) => findings.find((f) => f.id === id);
  const rows = tasks.filter((t) => all || t.assignee === session?.name)
    .sort((a, b) => (find(a.findingId) ? RANK[find(a.findingId)!.severity] : 4) - (find(b.findingId) ? RANK[find(b.findingId)!.severity] : 4));
  const status = (t: (typeof rows)[number]) => find(t.findingId)?.verification === "pending" ? tx("قيد المراجعة", "Under review")
    : t.status === "done" ? tx("منجزة", "Resolved") : t.status === "doing" ? tx("قيد التنفيذ", "In progress") : tx("لم تبدأ", "Not started");
  return (
    <Card>
      <div className="row between"><h3>{tx("المهام حسب الخطورة", "Tasks by severity")}</h3><button className="chip" onClick={() => setAll(!all)}>{all ? tx("كل الفريق", "Whole team") : tx("مهامي", "Mine")}</button></div>
      {rows.length === 0 ? <p className="muted">{tx("ما عندك مهام.", "You have no tasks.")}</p> : rows.map((t) => (
        <div key={t.id} className="row-item">
          <span>{l(t.title)}</span>
          <span className="row">{find(t.findingId) ? <SevBadge s={find(t.findingId)!.severity} /> : <Badge>{tx("بدون تصنيف", "Unrated")}</Badge>}<Badge tone="low">{status(t)}</Badge></span>
        </div>
      ))}
    </Card>
  );
}

/* ---------- الاجتماعات ---------- */
export function Meetings({ admin }: { admin?: boolean }) {
  const { tx, fmtDate } = useLang();
  const { session } = useSession();
  const toast = useToast();
  useDataVersion();
  const all = useExtra().meetings;
  const orgs = companies();
  const [org, setOrg] = useState("demo-co");
  const [title, setTitle] = useState("");
  const [when, setWhen] = useState("");
  const list = all.filter((m) => admin || m.org === session?.orgKey);
  const orgName = (k: string) => orgs.find((o) => o.key === k)?.name ?? k;
  const set = (id: string, p: Partial<Meeting>) => update((e) => { e.meetings = e.meetings.map((m) => (m.id === id ? { ...m, ...p } : m)); });
  function add() {
    if (!title.trim() || !when) return toast.err(tx("اكتب العنوان واختر الموعد", "Enter a title and date"));
    update((e) => { e.meetings.push({ id: uid("MT"), org, title: title.trim(), when: new Date(when).toISOString(), note: "", done: false }); });
    setTitle(""); setWhen("");
  }
  const section = (done: boolean, head: string) => {
    const rows = list.filter((m) => m.done === done).sort((a, b) => a.when.localeCompare(b.when));
    return (
      <Card style={{ marginBottom: 14 }}>
        <h3>{head}</h3>
        {rows.length === 0 ? <p className="muted">{tx("ما فيه اجتماعات.", "No meetings.")}</p> : rows.map((m) => (
          <div key={m.id} className="row-item">
            <div className="grow">
              <b>{m.title}</b><div className="muted small">{fmtDate(m.when)}{admin ? ` · ${orgName(m.org)}` : ""}</div>
              {done && (admin
                ? <input aria-label={tx("ملاحظات الاجتماع", "Meeting notes")} defaultValue={m.note} onBlur={(e) => set(m.id, { note: e.target.value })} placeholder={tx("اكتب ملاحظات الاجتماع", "Write meeting notes")} />
                : <div>{m.note}</div>)}
            </div>
            {admin && !done && <Btn size="sm" variant="line" onClick={() => set(m.id, { done: true })}>{tx("تم الاجتماع", "Mark held")}</Btn>}
          </div>
        ))}
      </Card>
    );
  };
  return (
    <>
      {section(false, tx("الاجتماعات القادمة مع إدارة المنصة", "Upcoming meetings with site admins"))}
      {section(true, tx("أرشيف الاجتماعات", "Meeting archive"))}
      {admin && (
        <Card>
          <h3>{tx("اجتماع جديد", "New meeting")}</h3>
          <div className="filters">
            <select aria-label={tx("الشركة", "Company")} value={org} onChange={(e) => setOrg(e.target.value)}>{orgs.map((o) => <option key={o.key} value={o.key}>{o.name}</option>)}</select>
            <input aria-label={tx("العنوان", "Title")} placeholder={tx("العنوان", "Title")} value={title} onChange={(e) => setTitle(e.target.value)} />
            <input aria-label={tx("الموعد", "Date")} type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
            <Btn onClick={add}>{tx("إضافة", "Add")}</Btn>
          </div>
        </Card>
      )}
    </>
  );
}

/** الشركات المعروفة في النسخة التجريبية. */
export function companies(): { key: string; name: string }[] {
  if (typeof window === "undefined") return [];
  const d = getDb();
  return [...new Set(d.members.map((m) => m.org))].map((key) => ({
    key,
    name: key === "demo-co" ? "Al-Waha Trading (Demo)" : d.accounts.find((a) => a.email === key)?.org ?? key,
  }));
}

/* ---------- الملاحظات ---------- */
export function Notes() {
  const { tx, fmtDate } = useLang();
  const { session } = useSession();
  const { notes, teams } = useExtra();
  const [text, setText] = useState<Record<string, string>>({});
  if (!session) return null;
  const owner = session.orgRole === "admin";
  const kinds: { k: NoteKind; t: string; write: boolean }[] = [
    { k: "personal", t: tx("ملاحظاتي الشخصية", "Personal notes"), write: true },
    { k: "manager", t: tx("ملاحظات المدير", "Manager notes"), write: owner },
    { k: "tech", t: tx("ملاحظات الفريق التقني", "Tech team notes"), write: owner || (teams[session.email] ?? "tech") === "tech" },
  ];
  function add(kind: NoteKind) {
    const v = (text[kind] ?? "").trim();
    if (!v) return;
    update((e) => { e.notes.unshift({ id: uid("NT"), org: session!.orgKey, kind, author: session!.name, email: session!.email, text: v, date: new Date().toISOString() }); });
    setText({ ...text, [kind]: "" });
  }
  return (
    <>
      <PageHead title={tx("الملاحظات", "Notes")} />
      <div className="grid g3">
        {kinds.map(({ k, t, write }) => {
          const rows = notes.filter((n) => n.org === session.orgKey && n.kind === k && (k !== "personal" || n.email === session.email));
          return (
            <Card key={k}>
              <h3>{t}</h3>
              {write && <><textarea aria-label={t} value={text[k] ?? ""} maxLength={500} onChange={(e) => setText({ ...text, [k]: e.target.value })} /><Btn size="sm" onClick={() => add(k)}>{tx("إضافة", "Add")}</Btn></>}
              {rows.length === 0 ? <p className="muted">{tx("ما فيه ملاحظات.", "No notes.")}</p> : rows.map((n) => (
                <div key={n.id} className="row-item">
                  <div className="grow"><div>{n.text}</div><div className="muted small">{n.author} · {fmtDate(n.date)}</div></div>
                  {n.email === session.email && <button className="btn ghost sm" onClick={() => update((e) => { e.notes = e.notes.filter((x) => x.id !== n.id); })}>{tx("حذف", "Delete")}</button>}
                </div>
              ))}
            </Card>
          );
        })}
      </div>
    </>
  );
}

/* ---------- الدردشة الداخلية ---------- */
export function Chat({ admin }: { admin?: boolean }) {
  const { tx } = useLang();
  const { session } = useSession();
  useDataVersion();
  const { messages } = useExtra();
  const [org, setOrg] = useState("demo-co");
  const [room, setRoom] = useState("general");
  const [text, setText] = useState("");
  if (!session) return null;
  if (!admin && session.orgRole === "admin")
    return <><PageHead title={tx("الدردشة", "Chat")} /><Notice>{tx("القناة والرسائل المباشرة للموظفين فقط. الموظفين يراسلونك من صفحة التذاكر.", "The channel and direct messages are for employees only. They reach you through tickets.")}</Notice></>;
  const orgKey = admin ? org : session.orgKey;
  const people = admin ? [] : getDb().members.filter((m) => m.org === orgKey && m.role === "member" && m.email !== session.email);
  const dm = (e: string) => "dm:" + [session.email, e].sort().join("|");
  const active = admin ? "general" : room;
  const log = messages.filter((m) => m.org === orgKey && m.room === active);
  function send(e: React.FormEvent) {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    update((x) => { x.messages.push({ id: uid("MS"), org: orgKey, room: active, from: session!.email, name: session!.name, text: v, date: new Date().toISOString() }); });
    setText("");
  }
  return (
    <>
      <PageHead title={tx("الدردشة الداخلية", "Internal chat")} sub={tx("القناة العامة للموظفين وإدارة المنصة، ومدير الشركة ما يشوفها.", "The general channel is shared by employees and site admins. The company owner cannot see it.")} />
      <div className="chat-grid">
        <div className="chat-list">
          {admin && <select aria-label={tx("الشركة", "Company")} value={org} onChange={(e) => setOrg(e.target.value)}>{companies().map((o) => <option key={o.key} value={o.key}>{o.name}</option>)}</select>}
          <button aria-pressed={active === "general"} onClick={() => setRoom("general")}>{tx("القناة العامة", "General channel")}</button>
          {people.map((p) => <button key={p.id} aria-pressed={active === dm(p.email)} onClick={() => setRoom(dm(p.email))}>{p.name}</button>)}
        </div>
        <Card>
          <div className="chat-log" role="log" aria-live="polite">
            {log.length === 0 && <p className="muted">{tx("ما فيه رسائل بعد.", "No messages yet.")}</p>}
            {log.map((m) => <div key={m.id} className={`bubble ${m.from === session.email ? "me" : ""}`}><b className="small">{m.name}</b><div>{m.text}</div></div>)}
          </div>
          <form className="ai-form" onSubmit={send}>
            <input aria-label={tx("رسالتك", "Your message")} value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} />
            <Btn type="submit">{tx("إرسال", "Send")}</Btn>
          </form>
        </Card>
      </div>
    </>
  );
}

/* ---------- التذاكر الداخلية لمدير الشركة ---------- */
export function OwnerTickets({ admin }: { admin?: boolean }) {
  const { tx, fmtDate } = useLang();
  const { session } = useSession();
  const toast = useToast();
  useDataVersion();
  const all = useExtra().owner;
  const [org, setOrg] = useState("demo-co");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  if (!session) return null;
  const owner = !admin && session.orgRole === "admin";
  const rows = all.filter((t) => (owner ? t.org === session.orgKey : t.from === session.email));
  function send() {
    if (!subject.trim() || body.trim().length < 5) return toast.err(tx("اكتب العنوان والرسالة", "Enter a subject and message"));
    update((e) => { e.owner.unshift({ id: uid("TK"), org: admin ? org : session!.orgKey, from: session!.email, subject: subject.trim(), body: body.trim(), date: new Date().toISOString(), status: "open" }); });
    setSubject(""); setBody("");
    toast.ok(tx("وصلت التذكرة لمدير الشركة", "Ticket sent to the company owner"));
  }
  const answer = (id: string, reply: string) => update((e) => { e.owner = e.owner.map((t) => (t.id === id ? { ...t, reply, status: "closed" } : t)); });
  return (
    <>
      <PageHead title={tx("تذاكر مدير الشركة", "Tickets to the company owner")} />
      {!owner && (
        <Card style={{ marginBottom: 16 }}>
          {admin && <Field label={tx("الشركة", "Company")} htmlFor="to"><select id="to" value={org} onChange={(e) => setOrg(e.target.value)}>{companies().map((o) => <option key={o.key} value={o.key}>{o.name}</option>)}</select></Field>}
          <Field label={tx("العنوان", "Subject")} htmlFor="ts"><input id="ts" value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
          <Field label={tx("الرسالة", "Message")} htmlFor="tb"><textarea id="tb" value={body} maxLength={1000} onChange={(e) => setBody(e.target.value)} /></Field>
          <Btn onClick={send}>{tx("إرسال للمدير", "Send to owner")}</Btn>
        </Card>
      )}
      {rows.length === 0 ? <Empty title={tx("ما فيه تذاكر.", "No tickets.")} /> : rows.map((t) => (
        <Card key={t.id} style={{ marginBottom: 12 }}>
          <div className="row between"><b>{t.subject}</b><Badge tone={t.status === "open" ? "amber" : "ok"}>{t.status === "open" ? tx("مفتوحة", "Open") : tx("مغلقة", "Closed")}</Badge></div>
          <div className="muted small"><span className="ltr">{t.from}</span> · {fmtDate(t.date)}</div>
          <p>{t.body}</p>
          {t.reply && <Notice tone="ok">{t.reply}</Notice>}
          {owner && t.status === "open" && <form className="ai-form" onSubmit={(e) => { e.preventDefault(); const v = new FormData(e.currentTarget).get("r") as string; if (v.trim()) answer(t.id, v.trim()); }}><input name="r" aria-label={tx("الرد", "Reply")} placeholder={tx("الرد", "Reply")} /><Btn type="submit" size="sm">{tx("رد وإغلاق", "Reply and close")}</Btn></form>}
        </Card>
      ))}
    </>
  );
}

export function TeamPage() {
  const { tx } = useLang();
  const { session } = useSession();
  return (
    <>
      <PageHead title={tx("الفريق", "Team")} />
      <div className="stack">{session?.orgRole === "admin" && <Performance />}<Leaderboard /></div>
    </>
  );
}
export function MeetingsPage() {
  const { tx } = useLang();
  return <><PageHead title={tx("الاجتماعات", "Meetings")} /><OwnerOnly><Meetings /></OwnerOnly></>;
}

/* ---------- الصورة والنبذة ---------- */
export function ProfileExtras() {
  const { tx } = useLang();
  const { session } = useSession();
  const toast = useToast();
  const prof = useExtra().profiles[session?.email ?? ""] ?? {};
  if (!session) return null;
  const save = (p: Partial<Profile>) => {
    const ok = update((e) => { e.profiles[session.email] = { ...e.profiles[session.email], ...p }; });
    if (!ok) toast.err(tx("الصورة كبيرة على مساحة المتصفح", "The image is too large for browser storage"));
  };
  function pick(file?: File) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      // نصغّر الصورة إلى 160 بكسل قبل الحفظ
      const c = document.createElement("canvas");
      const side = Math.min(img.width, img.height);
      c.width = c.height = 160;
      c.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160);
      save({ avatar: c.toDataURL("image/jpeg", 0.85) });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => toast.err(tx("الملف ليس صورة", "That file isn't an image"));
    img.src = url;
  }
  return (
    <Card style={{ marginBottom: 18 }}>
      <h3>{tx("الصورة والنبذة", "Picture and bio")}</h3>
      <div className="row"><Avatar name={session.name} email={session.email} large />
        <input type="file" accept="image/*" aria-label={tx("صورة الملف", "Profile picture")} onChange={(e) => pick(e.target.files?.[0])} />
        {prof.avatar && <Btn variant="line" size="sm" onClick={() => save({ avatar: undefined })}>{tx("إزالة الصورة", "Remove picture")}</Btn>}
      </div>
      <Field label={tx("نبذة عنك", "Bio")} htmlFor="bio"><textarea id="bio" key={session.email} defaultValue={prof.bio ?? ""} maxLength={300} onBlur={(e) => save({ bio: e.target.value })} /></Field>
    </Card>
  );
}

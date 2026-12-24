"use client";

import Link from "next/link";
import { ProfileExtras } from "./team";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "../api/client";
import { canDo } from "../lib/perm";
import { errorText, useApi, useSession } from "../lib/hooks";
import { useLang } from "../lib/lang";
import { PERMISSION_KEYS } from "../lib/data/seed";
import type { Finding, FindingStatus, PermissionKey, Severity, TaskStatus, Verification } from "../lib/types";
import { FindingExplain, FindingsAiTools } from "./AiDemo";
import { Badge, Btn, Card, DataTable, Empty, ErrorBox, Field, FindingStatusBadge, Loading, Modal, Notice, PageHead, SevBadge, VerifBadge, useToast } from "./ui";

/** Shared permission hook for company workspace actions. */
export function useCan() {
  const { session } = useSession();
  const rules = useApi(() => api.permissions.get());
  const members = useApi(() => api.members.list());
  return (k: PermissionKey) => canDo(k, session, rules.data, members.data);
}

function Gate<T>({ q, children }: { q: { data: T | undefined; loading: boolean; error: string | null }; children: (d: T) => React.ReactNode }) {
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox code={q.error} />;
  return <>{children(q.data as T)}</>;
}

/* ---------- Projects ---------- */
export function ProjectsView({ base }: { base: string }) {
  const { tx, l, fmtDate } = useLang();
  const toast = useToast();
  const can = useCan();
  const q = useApi(() => api.projects.list());
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [err, setErr] = useState("");
  async function create() {
    try {
      await api.projects.create(name, desc);
      toast.ok(tx("تم إنشاء المشروع", "Project created"));
      setOpen(false); setName(""); setDesc(""); setErr("");
    } catch (x) { setErr((x as Error).message); }
  }
  return (
    <>
      <PageHead title={tx("المشاريع", "Projects")} sub={tx("لكل مشروع أصوله ونتائجه ومهامه وأدلته وتقاريره.", "Each project has its own assets, findings, tasks, evidence and reports.")}
        actions={can("manage_projects") ? <Btn onClick={() => setOpen(true)}>{tx("مشروع جديد", "New project")}</Btn> : undefined} />
      <Gate q={q}>{(ps) => ps.length === 0 ? <Empty title={tx("لا توجد مشاريع بعد", "No projects yet")} text={tx("أنشئ أول مشروع لتبدأ.", "Create your first project to begin.")} /> : (
        <div className="grid g3">{ps.map((p) => (
          <Card key={p.id} className="hover-lift">
            <div className="row between"><h3 style={{ margin: 0 }}>{l(p.name)}</h3><Badge tone={p.status === "active" ? "ok" : ""}>{p.status === "active" ? tx("نشط", "Active") : p.status === "paused" ? tx("متوقف", "Paused") : tx("مكتمل", "Completed")}</Badge></div>
            <p className="muted">{l(p.description)}</p>
            <p className="small muted">{tx("آخر تحديث", "Updated")} {fmtDate(p.updated)}</p>
            <Link href={`${base}/projects/${p.id}/`} className="btn line sm">{tx("فتح المشروع", "Open project")}</Link>
          </Card>))}</div>)}</Gate>
      {open && (
        <Modal title={tx("مشروع جديد", "New project")} onClose={() => setOpen(false)}>
          {err && <Notice tone="err">{errorText(err, tx)}</Notice>}
          <div className="stack">
            <Field label={tx("اسم المشروع", "Project name")} htmlFor="pn"><input id="pn" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label={tx("الوصف", "Description")} htmlFor="pd"><textarea id="pd" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
            <Btn onClick={create}>{tx("إنشاء", "Create")}</Btn>
          </div>
        </Modal>)}
    </>
  );
}

/* ---------- Project detail with scoped tabs ---------- */
export function ProjectDetail({ id }: { id: string }) {
  const { tx, l } = useLang();
  const [tab, setTab] = useState<"findings" | "assets" | "tasks" | "evidence" | "reports">("findings");
  const p = useApi(() => api.projects.get(id), [id]);
  const tabs = [["findings", tx("النتائج", "Findings")], ["assets", tx("الأصول", "Assets")], ["tasks", tx("المهام", "Tasks")], ["evidence", tx("الأدلة", "Evidence")], ["reports", tx("التقارير", "Reports")]] as const;
  return (
    <Gate q={p}>{(proj) => !proj ? <Empty title={tx("المشروع غير موجود", "Project not found")} /> : (
      <>
        <PageHead title={l(proj.name)} sub={l(proj.description)} />
        <div className="tabs" role="tablist">{tabs.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{t}</button>)}</div>
        {tab === "findings" && <FindingsView project={id} embedded />}
        {tab === "assets" && <AssetsView project={id} embedded />}
        {tab === "tasks" && <TasksView project={id} embedded />}
        {tab === "evidence" && <EvidenceView project={id} embedded />}
        {tab === "reports" && <ReportsView project={id} embedded />}
      </>)}</Gate>
  );
}

/* ---------- Assets ---------- */
export function AssetsView({ project, embedded }: { project?: string; embedded?: boolean }) {
  const { tx } = useLang();
  const toast = useToast();
  const q = useApi(() => api.assets.list());
  const projects = useApi(() => api.projects.list());
  const [name, setName] = useState("");
  const [pid, setPid] = useState(project ?? "");
  const [type, setType] = useState<"web" | "api" | "mobile" | "cloud" | "repo">("web");
  const rows = (q.data ?? []).filter((a) => !project || a.projectId === project);
  const pname = (id: string) => { const p = projects.data?.find((x) => x.id === id); return p ? (p.name.ar ? tx(p.name.ar, p.name.en) : id) : id; };
  async function add() {
    const target = project ?? pid ?? projects.data?.[0]?.id;
    if (!name.trim() || !target) return toast.err(tx("أدخل اسم الأصل", "Enter an asset name"));
    await api.assets.create(target, name, type);
    setName("");
    toast.ok(tx("أُضيف الأصل", "Asset added"));
  }
  return (
    <>
      {!embedded && <PageHead title={tx("الأصول", "Assets")} />}
      <Gate q={q}>{() => rows.length === 0 ? <Empty title={tx("لا توجد أصول بعد. أضف أول أصل.", "No assets yet. Add your first one.")} /> : (
        <DataTable rows={rows} rowKey={(a) => a.id} cols={[
          { key: "n", label: tx("الأصل", "Asset"), render: (a) => <span className="ltr">{a.name}</span> },
          { key: "t", label: tx("النوع", "Type"), render: (a) => <Badge>{a.type}</Badge> },
          { key: "e", label: tx("البيئة", "Environment"), render: (a) => a.environment === "production" ? tx("إنتاج", "Production") : tx("تجريبية", "Staging") },
          { key: "c", label: tx("الأهمية", "Criticality"), render: (a) => <SevBadge s={a.criticality} /> },
          ...(embedded ? [] : [{ key: "p", label: tx("المشروع", "Project"), render: (a: { projectId: string }) => <span className="ltr">{pname(a.projectId)}</span> }]),
        ]} />)}</Gate>
      <Card style={{ marginTop: 16 }}>
        <h3>{tx("إضافة أصل", "Add an asset")}</h3>
        <div className="filters">
          <input aria-label={tx("اسم الأصل", "Asset name")} dir="ltr" placeholder="app.example.com" value={name} onChange={(e) => setName(e.target.value)} />
          <select aria-label={tx("النوع", "Type")} value={type} onChange={(e) => setType(e.target.value as typeof type)}>{["web", "api", "mobile", "cloud", "repo"].map((t) => <option key={t}>{t}</option>)}</select>
          {!project && <select aria-label={tx("المشروع", "Project")} value={pid} onChange={(e) => setPid(e.target.value)}>{(projects.data ?? []).map((p) => <option key={p.id} value={p.id}>{tx(p.name.ar, p.name.en)}</option>)}</select>}
          <Btn onClick={add}>{tx("إضافة", "Add")}</Btn>
        </div>
      </Card>
    </>
  );
}

/* ---------- Findings (filters come from the URL so dashboard cards deep-link) ---------- */
function useFilters() {
  const sp = useSearchParams();
  const router = useRouter();
  const get = (k: string) => sp.get(k) ?? "";
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp.toString());
    if (v) n.set(k, v); else n.delete(k);
    router.replace(`?${n.toString()}`);
  };
  return { get, set, clear: () => router.replace("?") };
}

export function FindingsView({ project, embedded }: { project?: string; embedded?: boolean }) {
  const { tx, l, fmtDate } = useLang();
  const toast = useToast();
  const f = useFilters();
  const q = useApi(() => api.findings.list());
  const projects = useApi(() => api.projects.list());
  const sev = f.get("severity"), st = f.get("status"), ver = f.get("verification"), due = f.get("due"), pj = project ?? f.get("project");
  const [now] = useState(() => Date.now());
  const rows = (q.data ?? []).filter((x) =>
    (!sev || x.severity === sev) && (!st || x.status === st) && (!ver || x.verification === ver) && (!pj || x.projectId === pj) &&
    (!due || (x.status !== "verified" && x.status !== "resolved" && new Date(x.due).getTime() - now < 14 * 864e5)));
  const [sel, setSel] = useState<Finding | null>(null);
  const active = [sev && `${tx("الخطورة", "Severity")}: ${sev}`, st && `${tx("الحالة", "Status")}: ${st}`, ver && `${tx("التحقق", "Verification")}: ${ver}`, due && tx("تستحق قريبًا", "Due soon")].filter(Boolean);
  async function setStatus(x: Finding, s: FindingStatus) {
    await api.findings.setStatus(x.id, s);
    toast.ok(tx("تم تحديث الحالة", "Status updated"));
    setSel(null);
  }
  return (
    <>
      {!embedded && <PageHead title={tx("المخاطر والنتائج", "Risks & Findings")} sub={tx("بيانات عينة للعرض.", "Sample data for demonstration.")} />}
      <div className="filters">
        <select aria-label={tx("الخطورة", "Severity")} value={sev} onChange={(e) => f.set("severity", e.target.value)}><option value="">{tx("كل الخطورات", "All severities")}</option>{(["critical", "high", "medium", "low"] as Severity[]).map((s) => <option key={s} value={s}>{s}</option>)}</select>
        <select aria-label={tx("الحالة", "Status")} value={st} onChange={(e) => f.set("status", e.target.value)}><option value="">{tx("كل الحالات", "All statuses")}</option>{(["open", "in_progress", "resolved", "verified"] as FindingStatus[]).map((s) => <option key={s} value={s}>{s}</option>)}</select>
        <select aria-label={tx("التحقق", "Verification")} value={ver} onChange={(e) => f.set("verification", e.target.value)}><option value="">{tx("كل حالات التحقق", "All verification")}</option>{(["not_requested", "pending", "passed", "failed"] as Verification[]).map((s) => <option key={s} value={s}>{s}</option>)}</select>
        {!project && <select aria-label={tx("المشروع", "Project")} value={pj} onChange={(e) => f.set("project", e.target.value)}><option value="">{tx("كل المشاريع", "All projects")}</option>{(projects.data ?? []).map((p) => <option key={p.id} value={p.id}>{tx(p.name.ar, p.name.en)}</option>)}</select>}
        {(active.length > 0 || (!project && pj)) && !embedded && <button className="btn ghost sm" onClick={f.clear}>{tx("مسح التصفية", "Clear filters")}</button>}
      </div>
      {!embedded && <FindingsAiTools rows={rows} />}
      <Gate q={q}>{() => rows.length === 0 ? <Empty title={tx("ما فيه نتائج تطابق التصفية", "No findings match the filters")} text={tx("غيّر التصفية أو امسحها.", "Change or clear the filters.")} /> : (
        <DataTable rows={rows} rowKey={(x) => x.id} cols={[
          { key: "id", label: "ID", render: (x) => <span className="ltr">{x.id}</span> },
          { key: "t", label: tx("النتيجة", "Finding"), render: (x) => <button className="btn ghost sm" style={{ textAlign: "start" }} onClick={() => setSel(x)}>{l(x.title)}</button> },
          { key: "s", label: tx("الخطورة", "Severity"), render: (x) => <SevBadge s={x.severity} /> },
          { key: "st", label: tx("الحالة", "Status"), render: (x) => <FindingStatusBadge s={x.status} /> },
          { key: "v", label: tx("التحقق", "Verification"), render: (x) => <VerifBadge v={x.verification} /> },
          { key: "d", label: tx("الاستحقاق", "Due"), render: (x) => fmtDate(x.due) },
        ]} />)}</Gate>
      {sel && (
        <Modal title={l(sel.title)} onClose={() => setSel(null)}>
          <p>{l(sel.detail)}</p>
          <div className="row"><SevBadge s={sel.severity} /><FindingStatusBadge s={sel.status} /><VerifBadge v={sel.verification} /></div>
          <FindingExplain f={sel} />
          <div className="row" style={{ marginTop: 14 }}>
            {sel.status === "open" && <Btn size="sm" onClick={() => setStatus(sel, "in_progress")}>{tx("بدء المعالجة", "Start remediation")}</Btn>}
            {sel.status === "in_progress" && <Btn size="sm" onClick={() => setStatus(sel, "resolved")}>{tx("تمت المعالجة", "Mark resolved")}</Btn>}
            {sel.status === "resolved" && sel.verification !== "pending" && <Btn size="sm" variant="line" onClick={async () => { await api.findings.requestVerification(sel.id); toast.ok(tx("طُلب التحقق", "Verification requested")); setSel(null); }}>{tx("اطلب التحقق", "Request verification")}</Btn>}
          </div>
        </Modal>)}
    </>
  );
}

/* ---------- Tasks ---------- */
export function TasksView({ project, embedded }: { project?: string; embedded?: boolean }) {
  const { tx, l, fmtDate } = useLang();
  const toast = useToast();
  const q = useApi(() => api.tasks.list());
  const projects = useApi(() => api.projects.list());
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const rows = (q.data ?? []).filter((t) => !project || t.projectId === project);
  const cols: { k: TaskStatus; t: string }[] = [{ k: "todo", t: tx("للتنفيذ", "To do") }, { k: "doing", t: tx("قيد التنفيذ", "In progress") }, { k: "done", t: tx("منجزة", "Done") }];
  async function add() {
    const pid = project ?? projects.data?.[0]?.id;
    if (!title.trim() || !pid) return toast.err(tx("أدخل عنوان المهمة", "Enter a task title"));
    await api.tasks.create(pid, title, due || new Date().toISOString());
    setTitle("");
  }
  return (
    <>
      {!embedded && <PageHead title={tx("المهام", "Tasks")} />}
      <Gate q={q}>{() => (
        <div className="grid g3">{cols.map((c) => (
          <Card key={c.k}><h3>{c.t} <span className="muted">({rows.filter((t) => t.status === c.k).length})</span></h3>
            <div className="stack">{rows.filter((t) => t.status === c.k).map((t) => (
              <div key={t.id} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 10 }}>
                <b>{l(t.title)}</b><div className="small muted">{t.assignee} · {fmtDate(t.due)}</div>
                <select aria-label={tx("تغيير الحالة", "Change status")} value={t.status} onChange={(e) => api.tasks.setStatus(t.id, e.target.value as TaskStatus)}>{cols.map((o) => <option key={o.k} value={o.k}>{o.t}</option>)}</select>
              </div>))}
              {rows.filter((t) => t.status === c.k).length === 0 && <p className="muted small">{tx("لا توجد مهام", "No tasks")}</p>}</div>
          </Card>))}</div>)}</Gate>
      <Card style={{ marginTop: 16 }}>
        <div className="filters" style={{ marginBottom: 0 }}>
          <input aria-label={tx("عنوان المهمة", "Task title")} placeholder={tx("مهمة جديدة", "New task")} value={title} onChange={(e) => setTitle(e.target.value)} />
          <input aria-label={tx("تاريخ الاستحقاق", "Due date")} type="date" dir="ltr" value={due} onChange={(e) => setDue(e.target.value)} />
          <Btn onClick={add}>{tx("إضافة", "Add")}</Btn>
        </div>
      </Card>
    </>
  );
}

/* ---------- Evidence ---------- */
export function EvidenceView({ project, embedded }: { project?: string; embedded?: boolean }) {
  const { tx, fmtDate } = useLang();
  const toast = useToast();
  const can = useCan();
  const { session } = useSession();
  const q = useApi(() => api.evidence.list());
  const projects = useApi(() => api.projects.list());
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"screenshot" | "log" | "config" | "note">("note");
  const rows = (q.data ?? []).filter((e) => !project || e.projectId === project);
  const mayDelete = session?.workspace === "developer" || can("delete_evidence");
  async function add() {
    const pid = project ?? projects.data?.[0]?.id;
    if (!name.trim() || !pid) return toast.err(tx("أدخل اسم الدليل", "Enter an evidence name"));
    await api.evidence.add(pid, name, kind);
    setName("");
    toast.ok(tx("أُضيف الدليل (محاكاة، لا رفع حقيقي)", "Evidence added (simulated, no real upload)"));
  }
  async function del(id: string) {
    try { await api.evidence.remove(id); } catch (x) { toast.err(errorText((x as Error).message, tx)); }
  }
  return (
    <>
      {!embedded && <PageHead title={tx("الأدلة", "Evidence")} />}
      <Gate q={q}>{() => rows.length === 0 ? <Empty title={tx("لا توجد أدلة بعد", "No evidence yet")} /> : (
        <DataTable rows={rows} rowKey={(e) => e.id} cols={[
          { key: "n", label: tx("الدليل", "Evidence"), render: (e) => <span className="ltr">{e.name}</span> },
          { key: "k", label: tx("النوع", "Kind"), render: (e) => <Badge>{e.kind}</Badge> },
          { key: "u", label: tx("رفعه", "Uploaded by"), render: (e) => e.uploadedBy },
          { key: "d", label: tx("التاريخ", "Date"), render: (e) => fmtDate(e.date) },
          { key: "a", label: "", render: (e) => mayDelete ? <button className="btn ghost sm" onClick={() => del(e.id)}>{tx("حذف", "Delete")}</button> : null },
        ]} />)}</Gate>
      <Card style={{ marginTop: 16 }}>
        <div className="filters" style={{ marginBottom: 0 }}>
          <input aria-label={tx("اسم الدليل", "Evidence name")} dir="ltr" placeholder="fix-proof.png" value={name} onChange={(e) => setName(e.target.value)} />
          <select aria-label={tx("النوع", "Kind")} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>{["screenshot", "log", "config", "note"].map((k) => <option key={k}>{k}</option>)}</select>
          <Btn onClick={add}>{tx("إضافة دليل", "Add evidence")}</Btn>
        </div>
      </Card>
    </>
  );
}

/* ---------- Reports ---------- */
export function ReportsView({ project, embedded }: { project?: string; embedded?: boolean }) {
  const { tx, l, fmtDate } = useLang();
  const toast = useToast();
  const can = useCan();
  const q = useApi(() => api.reports.list());
  const projects = useApi(() => api.projects.list());
  const rows = (q.data ?? []).filter((r) => !project || r.projectId === project);
  async function gen() {
    const pid = project ?? projects.data?.[0]?.id;
    if (!pid) return;
    try { await api.reports.generate(pid, "summary"); toast.ok(tx("أُنشئ تقرير ملخص (عينة)", "Summary report created (sample)")); } catch (x) { toast.err(errorText((x as Error).message, tx)); }
  }
  return (
    <>
      {!embedded && <PageHead title={tx("التقارير", "Reports")} actions={can("export_reports") ? <Btn onClick={gen}>{tx("إنشاء تقرير", "Create report")}</Btn> : undefined} />}
      {embedded && can("export_reports") && <div style={{ marginBottom: 12 }}><Btn size="sm" onClick={gen}>{tx("إنشاء تقرير", "Create report")}</Btn></div>}
      <Gate q={q}>{() => rows.length === 0 ? <Empty title={tx("لا توجد تقارير بعد", "No reports yet")} /> : (
        <DataTable rows={rows} rowKey={(r) => r.id} cols={[
          { key: "t", label: tx("التقرير", "Report"), render: (r) => l(r.title) },
          { key: "k", label: tx("النوع", "Kind"), render: (r) => <Badge>{r.kind}</Badge> },
          { key: "s", label: tx("الحالة", "Status"), render: (r) => <Badge tone={r.status === "final" ? "ok" : "amber"}>{r.status === "final" ? tx("نهائي", "Final") : tx("مسودة", "Draft")}</Badge> },
          { key: "d", label: tx("التاريخ", "Date"), render: (r) => fmtDate(r.date) },
        ]} />)}</Gate>
      <p className="small muted">{tx("هذه تقارير تجريبية، ولا تطلع منها ملفات.", "These are demo reports and produce no files.")}</p>
    </>
  );
}

/* ---------- Notifications ---------- */
export function NotificationsView() {
  const { tx, l, fmtDate } = useLang();
  const q = useApi(() => api.notifications.list());
  return (
    <>
      <PageHead title={tx("الإشعارات", "Notifications")} actions={<Btn variant="line" size="sm" onClick={() => api.notifications.markAllRead()}>{tx("تعليم الكل كمقروء", "Mark all as read")}</Btn>} />
      <Gate q={q}>{(ns) => ns.length === 0 ? <Empty title={tx("ما عندك إشعارات", "You have no notifications")} /> : (
        <div className="stack">{ns.map((n) => (
          <Card key={n.id} style={{ borderInlineStart: n.read ? undefined : "4px solid var(--accent)" }}>
            <div className="row between"><b>{l(n.title)}</b><span className="small muted">{fmtDate(n.date)}</span></div>
            <p style={{ margin: "6px 0" }}>{l(n.body)}</p>
            <div className="row">{n.href && <Link href={n.href} className="btn line sm">{tx("فتح", "Open")}</Link>}{!n.read && <button className="btn ghost sm" onClick={() => api.notifications.markRead(n.id)}>{tx("تعليم كمقروء", "Mark read")}</button>}</div>
          </Card>))}</div>)}</Gate>
    </>
  );
}

/* ---------- Profile & settings ---------- */
export function SettingsView() {
  const { tx, lang, setLang } = useLang();
  const toast = useToast();
  const { session } = useSession();
  const [name, setName] = useState<string | null>(null);
  const v = name ?? session?.name ?? "";
  const rules = useApi(() => api.permissions.get());
  const members = useApi(() => api.members.list());
  const isAdmin = session?.workspace === "company" && session.orgRole === "admin";
  const labels: Record<PermissionKey, string> = {
    manage_projects: tx("إدارة المشاريع", "Manage projects"), invite_members: tx("دعوة الأعضاء", "Invite members"), export_reports: tx("إنشاء التقارير", "Create reports"),
    respond_quotes: tx("الرد على عروض الأسعار", "Respond to quotations"), manage_billing: tx("إدارة الفوترة", "Manage billing"), delete_evidence: tx("حذف الأدلة", "Delete evidence"),
  };
  return (
    <>
      <PageHead title={tx("الملف والإعدادات", "Profile and settings")} />
      <div className="grid g2">
        <Card>
          <h3>{tx("الملف الشخصي", "Profile")}</h3>
          <div className="stack">
            <Field label={tx("الاسم", "Name")} htmlFor="nm"><input id="nm" value={v} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label={tx("البريد", "Email")} htmlFor="em"><input id="em" dir="ltr" value={session?.email ?? ""} readOnly /></Field>
            <Btn onClick={async () => { try { await api.auth.updateProfile(v); toast.ok(tx("تم الحفظ", "Saved")); } catch { toast.err(tx("ما انحفظ التعديل. تحقق من الاسم.", "Your changes weren't saved. Check the name.")); } }}>{tx("حفظ", "Save")}</Btn>
          </div>
        </Card>
        <Card>
          <h3>{tx("اللغة", "Language")}</h3>
          <div className="row">
            <Btn variant={lang === "ar" ? "primary" : "line"} onClick={() => setLang("ar")}>العربية</Btn>
            <Btn variant={lang === "en" ? "primary" : "line"} onClick={() => setLang("en")}>English</Btn>
          </div>
          <p className="small muted">{tx("يُحفظ اختيارك في هذا المتصفح.", "Your choice is saved in this browser.")}</p>
        </Card>
      </div>
      <div style={{ marginTop: 18 }}><ProfileExtras /></div>
      {isAdmin && rules.data && (
        <Card style={{ marginTop: 18 }}>
          <h3>{tx("الصلاحيات التشغيلية", "Operational permissions")}</h3>
          <p className="muted small">{tx("مدير المنظمة يحدد من ينفّذ كل إجراء حساس.", "The organisation admin decides who can do each sensitive action.")}</p>
          <div className="stack">{PERMISSION_KEYS.map((k) => {
            const r = rules.data![k];
            return (
              <div key={k} className="row between" style={{ borderBottom: "1px solid var(--line)", paddingBottom: 8 }}>
                <span>{labels[k]}</span>
                <select aria-label={labels[k]} value={r.mode} onChange={async (e) => { await api.permissions.set(k, { mode: e.target.value as "admin" | "selected" | "all", selected: r.selected.length ? r.selected : (members.data ?? []).filter((m) => m.role === "member").slice(0, 1).map((m) => m.id) }); toast.ok(tx("تم تحديث الصلاحية", "Permission updated")); }}>
                  <option value="admin">{tx("المدير فقط", "Admin only")}</option><option value="selected">{tx("أعضاء محددون", "Selected members")}</option><option value="all">{tx("كل الأعضاء", "All members")}</option>
                </select>
              </div>);
          })}</div>
        </Card>)}
    </>
  );
}

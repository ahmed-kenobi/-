"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "../../components/../api/client";
import { Card, DemoBanner, Empty, ErrorBox, Loading, PageHead, SevBadge, Stat } from "../../components/ui";
import { Dashboard, Leaderboard, Meetings, Performance, SeverityTasks } from "../../components/team";
import { useApi, useSession } from "../../lib/hooks";
import { useLang } from "../../lib/lang";

export default function Overview() {
  const { tx, l } = useLang();
  const { session } = useSession();
  const owner = session?.orgRole === "admin";
  const [now] = useState(() => Date.now());
  const f = useApi(() => api.findings.list());
  const t = useApi(() => api.tasks.list());
  const p = useApi(() => api.projects.list());
  if (f.loading || t.loading || p.loading) return <Loading />;
  if (f.error || t.error || p.error) return <ErrorBox code={(f.error ?? t.error ?? p.error)!} />;
  const fs = f.data ?? [], ts = t.data ?? [];
  const openF = fs.filter((x) => x.status === "open" || x.status === "in_progress");
  const soon = fs.filter((x) => x.status !== "verified" && x.status !== "resolved" && new Date(x.due).getTime() - now < 14 * 864e5);
  const top = [...openF].sort((a, b) => ["critical", "high", "medium", "low"].indexOf(a.severity) - ["critical", "high", "medium", "low"].indexOf(b.severity)).slice(0, 5);
  return (
    <>
      <PageHead title={tx("نظرة عامة", "Overview")} sub={tx("اضغط أي رقم لعرض قائمته. الرسوم في صفحة تحليل المخاطر.", "Click a number to see its list. Charts are in Risk Analysis.")} />
      <Dashboard widgets={[
        ...(owner ? [
          { id: "perf", title: tx("أداء الموظفين", "Employee performance"), node: <Performance /> },
          { id: "meet", title: tx("الاجتماعات", "Meetings"), node: <Meetings /> },
        ] : [
          { id: "mine", title: tx("المهام حسب الخطورة", "Tasks by severity"), node: <SeverityTasks /> },
          { id: "rank", title: tx("ترتيب الموظفين", "Leaderboard"), node: <Leaderboard /> },
        ]),
        { id: "stats", title: tx("الأرقام", "Numbers"), node: (
      <div className="grid g4">
        <Stat n={p.data?.length ?? 0} label={tx("المشاريع", "Projects")} href="/app/projects/" />
        <Stat n={openF.length} label={tx("نتائج مفتوحة", "Open findings")} href="/app/risks/?status=open" tone="warn" />
        <Stat n={fs.filter((x) => x.severity === "critical" || x.severity === "high").length} label={tx("حرجة وعالية", "Critical & high")} href="/app/risks/?severity=critical" tone="crit" />
        <Stat n={soon.length} label={tx("تستحق قريبًا", "Due soon")} href="/app/risks/?due=soon" />
        <Stat n={fs.filter((x) => x.verification === "pending").length} label={tx("بانتظار التحقق", "Pending verification")} href="/app/risks/?verification=pending" />
        <Stat n={fs.filter((x) => x.verification === "failed").length} label={tx("فشل التحقق", "Failed verification")} href="/app/risks/?verification=failed" tone="crit" />
        <Stat n={ts.filter((x) => x.status !== "done").length} label={tx("مهام مفتوحة", "Open tasks")} href="/app/tasks/" />
        <Stat n={fs.filter((x) => x.status === "verified").length} label={tx("تم التحقق", "Verified")} href="/app/risks/?status=verified" />
      </div>
        ) },
        { id: "top", title: tx("الأعلى أولوية", "Top priorities"), node: (
      <Card>
        <h3>{tx("الأعلى أولوية", "Top priorities")}</h3>
        {top.length === 0 ? <Empty title={tx("ما فيه نتائج مفتوحة حاليًا. وهذا ما يعني إن النظام خالٍ من الثغرات.", "No open findings right now. This doesn't mean the system has no weaknesses.")} /> : top.map((x) => (
          <div key={x.id} className="row between" style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
            <span>{l(x.title)}</span><span className="row"><SevBadge s={x.severity} /><Link href={`/app/risks/?project=${x.projectId}`} className="small">{tx("المشروع", "Project")}</Link></span>
          </div>))}
      </Card>
        ) },
      ]} />
      <div style={{ marginTop: 18 }}><DemoBanner /></div>
    </>
  );
}

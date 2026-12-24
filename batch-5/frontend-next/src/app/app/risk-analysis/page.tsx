"use client";

import { api } from "../../../api/client";
import { BarChart, Donut, HBars, LineChart } from "../../../components/charts";
import { Card, ErrorBox, Loading, PageHead } from "../../../components/ui";
import { useApi } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";
import type { Severity } from "../../../lib/types";

export default function RiskAnalysis() {
  const { tx } = useLang();
  const f = useApi(() => api.findings.list());
  if (f.loading) return <Loading />;
  if (f.error) return <ErrorBox code={f.error} />;
  const fs = f.data ?? [];
  const sevs: Severity[] = ["critical", "high", "medium", "low"];
  const sevLabel = { critical: tx("حرجة", "Critical"), high: tx("عالية", "High"), medium: tx("متوسطة", "Medium"), low: tx("منخفضة", "Low") };
  const colors = { critical: "#cc3d36", high: "#de6a2c", medium: "#e5a21a", low: "#3f7fc0" };
  const stats = ["open", "in_progress", "resolved", "verified"] as const;
  const stLabel = { open: tx("مفتوحة", "Open"), in_progress: tx("قيد المعالجة", "In progress"), resolved: tx("تمت المعالجة", "Resolved"), verified: tx("تم التحقق", "Verified") };
  const months = [tx("يوليو", "Jul"), tx("أغسطس", "Aug"), tx("سبتمبر", "Sep"), tx("أكتوبر", "Oct"), tx("نوفمبر", "Nov"), tx("ديسمبر", "Dec")];
  const trend = [14, 13, 11, 12, 9, fs.filter((x) => x.status === "open" || x.status === "in_progress").length];
  return (
    <>
      <PageHead title={tx("تحليل المخاطر", "Risk Analysis")} sub={tx("بيانات عينة، والاتجاه الشهري مثال فقط.", "Sample data. The monthly trend is only an example.")} />
      <div className="grid g2">
        <Card><h3>{tx("حسب الخطورة", "By severity")}</h3><Donut segments={sevs.map((s) => ({ label: sevLabel[s], value: fs.filter((x) => x.severity === s).length, color: colors[s] }))} /></Card>
        <Card><h3>{tx("حسب الحالة", "By status")}</h3><BarChart data={stats.map((s) => ({ label: stLabel[s], value: fs.filter((x) => x.status === s).length }))} /></Card>
        <Card><h3>{tx("النتائج المفتوحة عبر الأشهر", "Open findings over months")}</h3><LineChart values={trend} labels={months} /></Card>
        <Card><h3>{tx("حسب المشروع", "By project")}</h3><HBars data={Object.entries(fs.reduce<Record<string, number>>((a, x) => ((a[x.projectId] = (a[x.projectId] ?? 0) + 1), a), {})).map(([k, v]) => ({ label: k, value: v }))} /></Card>
      </div>
    </>
  );
}

"use client";

import { api } from "../../../api/client";
import { BarChart, HBars, LineChart } from "../../../components/charts";
import { Card, ErrorBox, Loading, PageHead } from "../../../components/ui";
import { serviceBySlug } from "../../../lib/data/services";
import { useApi } from "../../../lib/hooks";
import { useLang } from "../../../lib/lang";

export default function Analytics() {
  const { tx, l } = useLang();
  const q = useApi(() => api.admin.analytics());
  if (q.loading) return <Loading />;
  if (q.error || !q.data) return <ErrorBox code={q.error ?? "error"} />;
  const d = q.data;
  const months = d.months.map((m) => l(m));
  return (
    <>
      <PageHead title={tx("تحليلات المنصة", "Platform analytics")} sub={tx("أرقام للتوضيح فقط في النموذج الأولي.", "Illustrative numbers for the prototype.")} />
      <div className="grid g2">
        <Card><h3>{tx("التسجيلات", "Sign-ups")}</h3><LineChart values={d.signups} labels={months} /></Card>
        <Card><h3>{tx("الإيراد (محاكاة)", "Revenue (simulated)")}</h3><BarChart data={d.revenue.map((v, i) => ({ label: months[i], value: v }))} money /></Card>
        <Card><h3>{tx("الخدمات الأكثر طلبًا", "Most requested services")}</h3><HBars data={d.serviceMix.map((s) => ({ label: serviceBySlug(s.slug) ? l(serviceBySlug(s.slug)!.title) : s.slug, value: s.value }))} /></Card>
      </div>
    </>
  );
}

"use client";

import { api } from "../../api/client";
import { Btn, Card, ErrorBox, Loading, PageHead, QuoteBadge, Stat } from "../../components/ui";
import { BUNDLES, serviceBySlug } from "../../lib/data/services";
import { useApi } from "../../lib/hooks";
import { useLang } from "../../lib/lang";

export default function DevOverview() {
  const { tx, l } = useLang();
  const f = useApi(() => api.findings.list());
  const p = useApi(() => api.projects.list());
  const e = useApi(() => api.evidence.list());
  const o = useApi(() => api.orders.list());
  const q = useApi(() => api.quotes.list());
  if (f.loading || p.loading || e.loading) return <Loading />;
  if (f.error || p.error || e.error) return <ErrorBox code={(f.error ?? p.error ?? e.error)!} />;
  const fs = f.data ?? [];
  const bundle = BUNDLES.find((b) => (o.data ?? []).some((x) => x.itemId === b.id));
  return (
    <>
      <PageHead title={tx("نظرة عامة", "Overview")} sub={tx("بيانات عينة للعرض.", "Sample data for demonstration.")} actions={<Btn href="/dev/review-intake/">{tx("طلب مراجعة", "Request a review")}</Btn>} />
      <div className="grid g4">
        <Stat n={p.data?.length ?? 0} label={tx("المشاريع", "Projects")} href="/dev/projects/" />
        <Stat n={fs.filter((x) => x.status === "open" || x.status === "in_progress").length} label={tx("نتائج مفتوحة", "Open findings")} href="/dev/findings/?status=open" />
        <Stat n={fs.filter((x) => x.verification === "pending").length} label={tx("بانتظار إعادة الاختبار", "Awaiting retest")} href="/dev/findings/?verification=pending" />
        <Stat n={e.data?.length ?? 0} label={tx("الأدلة", "Evidence")} href="/dev/evidence/" />
      </div>
      <Card style={{ marginTop: 18 }}>
        <h3>{tx("البكج المشترك فيه", "Your bundle")}</h3>
        {bundle ? (
          <><p><b>{l(bundle.name)}</b></p><ul className="check">{bundle.services.map((s) => <li key={s}>{l(serviceBySlug(s)!.title)}</li>)}{bundle.exclusive && <li>{l(bundle.exclusive)}</li>}</ul></>
        ) : (
          <><p className="muted">{tx("ما أنت مشترك في بكج.", "You don't have a bundle yet.")}</p><Btn href="/#pricing" variant="line" size="sm">{tx("اعرض البكجات", "View bundles")}</Btn></>
        )}
      </Card>
      <Card style={{ marginTop: 18 }}>
        <h3>{tx("المواقع والفحوصات المرسلة", "Submitted sites and scans")}</h3>
        {(p.data ?? []).map((x) => <div key={x.id} className="row-item"><span>{l(x.name)}</span><Btn href="/dev/projects/" size="sm" variant="line">{tx("المشاريع", "Projects")}</Btn></div>)}
        {(q.data ?? []).map((x) => <div key={x.id} className="row-item"><span>{serviceBySlug(x.serviceSlug) ? l(serviceBySlug(x.serviceSlug)!.title) : x.serviceSlug}</span><QuoteBadge s={x.status} /></div>)}
        <div className="row" style={{ marginTop: 10 }}><Btn href="/dev/findings/" size="sm" variant="line">{tx("الثغرات", "Vulnerabilities")}</Btn><Btn href="/dev/evidence/" size="sm" variant="line">{tx("التقارير الأمنية والأدلة", "Security reports and evidence")}</Btn></div>
      </Card>
      <Card style={{ marginTop: 18 }}><h3>{tx("الخطوة التالية", "Next step")}</h3><p className="muted">{tx("أصلح النتيجة، وأرفق الدليل، ثم اطلب إعادة الاختبار.", "Fix the finding, attach proof, then request a retest.")}</p></Card>
    </>
  );
}

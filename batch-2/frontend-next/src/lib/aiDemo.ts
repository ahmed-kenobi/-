/**
 * ردود تجريبية جاهزة تُبنى من بيانات العينة، بدون أي اتصال بالذكاء الاصطناعي.
 * تُعرض بوسم "عرض تجريبي" إلى أن تُربط الواجهة بالخادم الحقيقي.
 */
import type { Finding, Severity } from "./types";

type T = (ar: string, en: string) => string;
const RANK: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };

export function explainDemo(f: Finding, l: (v: Finding["title"]) => string, tx: T) {
  return {
    text: tx(
      `المشكلة: ${l(f.title)}. ${l(f.detail)} إهمالها قد يعرّض بيانات الشركة أو خدماتها للخطر، ومعالجتها مبكرًا أرخص من معالجة حادثة.`,
      `Issue: ${l(f.title)}. ${l(f.detail)} Leaving it open can expose company data or services, and fixing it early costs less than handling an incident.`),
    steps: [
      tx("حدد الأصل المتأثر وأخبر المسؤول عنه.", "Identify the affected asset and tell its owner."),
      tx("طبّق التوصية المذكورة في النتيجة على بيئة اختبار أولًا.", "Apply the recommendation on a test environment first."),
      tx("انشر الإصلاح ثم اطلب إعادة التحقق.", "Deploy the fix, then request re-verification."),
    ],
  };
}

export function prioritizeDemo(rows: Finding[]) {
  return rows
    .filter((f) => f.status !== "resolved" && f.status !== "verified")
    .sort((a, b) => RANK[a.severity] - RANK[b.severity] || a.due.localeCompare(b.due));
}

export function summaryDemo(rows: Finding[], tx: T) {
  const open = rows.filter((f) => f.status !== "resolved" && f.status !== "verified");
  const count = (s: Severity) => open.filter((f) => f.severity === s).length;
  return tx(
    `يوجد ${open.length} نتيجة مفتوحة: ${count("critical")} حرجة، ${count("high")} عالية، ${count("medium")} متوسطة، ${count("low")} منخفضة. ابدأ بالحرجة والعالية، وهذا الملخص يغطي النطاق المتفق عليه فقط ولا يعني أن النظام آمن بالكامل.`,
    `There are ${open.length} open findings: ${count("critical")} critical, ${count("high")} high, ${count("medium")} medium, ${count("low")} low. Start with critical and high. This covers the agreed scope only and does not mean the system is fully secure.`);
}

export function scopeDemo(needs: string, tx: T) {
  return tx(
    `النطاق المقترح: فحص مصرّح لما ذُكر في الطلب (${needs}). خارج النطاق: أي نظام لا يملكه العميل. أسئلة قبل البدء: من يملك الأنظمة؟ ما بيئة الاختبار؟ ما المواعيد المسموحة؟`,
    `Proposed scope: authorized testing of what the request describes (${needs}). Out of scope: any system the customer does not own. Questions before starting: who owns the systems? which environment? which allowed dates?`);
}

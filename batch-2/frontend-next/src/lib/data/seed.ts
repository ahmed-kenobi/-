/**
 * Centralised DEMO data. Everything here is sample content:
 * none of it describes a real scan, real vulnerability, real customer or real payment.
 */
import type {
  Account, Asset, AuditEntry, Evidence, Finding, Member, Notification, Order, PermissionKey,
  PermissionRule, Project, Quote, Report, Session, Task,
} from "../types";

export const DEMO_PASSWORD_HINT = "any non-empty password";
export const DEMO_MFA_CODE = "123456";

const day = 86400000;
export function iso(offset = 0): string {
  return new Date(Date.now() + offset * day).toISOString().slice(0, 10);
}

export interface DemoUser {
  name: string;
  session: Omit<Session, "email" | "name" | "mfaPassed">;
}

export const DEMO_USERS: Record<string, DemoUser> = {
  "company@demo.test": {
    name: "Laila Al-Harbi",
    session: { workspace: "company", orgRole: "admin", accountState: "active", onboarded: true, orgName: "Al-Waha Trading (Demo)", orgKey: "demo-co" },
  },
  "member@demo.test": {
    name: "Omar Al-Qahtani",
    session: { workspace: "company", orgRole: "member", accountState: "active", onboarded: true, orgName: "Al-Waha Trading (Demo)", orgKey: "demo-co" },
  },
  "pending@demo.test": {
    name: "Reem Al-Zahrani",
    session: { workspace: "company", orgRole: "admin", accountState: "pending", onboarded: true, orgName: "Noor Logistics (Demo)", orgKey: "pending@demo.test" },
  },
  "dev@demo.test": {
    name: "Faisal Al-Otaibi",
    session: { workspace: "developer", orgRole: "admin", accountState: "active", onboarded: true, orgKey: "demo-dev" },
  },
  "admin@demo.test": {
    name: "Platform Admin",
    session: { workspace: "admin", orgRole: "admin", accountState: "active", onboarded: true, orgKey: "platform" },
  },
};

export const ACCOUNTS: Account[] = [
  { id: "A-01", name: "Laila Al-Harbi", email: "company@demo.test", kind: "company", org: "Al-Waha Trading (Demo)", state: "active", created: iso(-120) },
  { id: "A-02", name: "Omar Al-Qahtani", email: "member@demo.test", kind: "company", org: "Al-Waha Trading (Demo)", state: "active", created: iso(-110) },
  { id: "A-03", name: "Reem Al-Zahrani", email: "pending@demo.test", kind: "company", org: "Noor Logistics (Demo)", state: "pending", created: iso(-9) },
  { id: "A-04", name: "Faisal Al-Otaibi", email: "dev@demo.test", kind: "developer", state: "active", created: iso(-60) },
  { id: "A-05", name: "Huda Al-Dossary", email: "huda@sample.test", kind: "company", org: "Dar Al-Ilm Academy (Demo)", state: "active", created: iso(-200) },
  { id: "A-06", name: "Khaled Al-Mutairi", email: "khaled@sample.test", kind: "developer", state: "new", created: iso(-2) },
];

export const PROJECTS: Project[] = [
  { id: "P-1", org: "demo-co", name: { ar: "المتجر الإلكتروني", en: "Online Store" }, description: { ar: "الموقع وواجهة الطلبات والدفع التجريبي", en: "Website, ordering API and sample checkout" }, owner: "Laila Al-Harbi", status: "active", updated: iso(-1) },
  { id: "P-2", org: "demo-co", name: { ar: "بوابة الموارد البشرية", en: "HR Portal" }, description: { ar: "بوابة داخلية للموظفين", en: "Internal employee portal" }, owner: "Omar Al-Qahtani", status: "active", updated: iso(-3) },
  { id: "P-3", org: "demo-co", name: { ar: "تطبيق التوصيل", en: "Delivery App" }, description: { ar: "تطبيق جوال وخدمات الخلفية", en: "Mobile app and backend services" }, owner: "Laila Al-Harbi", status: "paused", updated: iso(-14) },
  { id: "P-4", org: "demo-dev", name: { ar: "واجهة تطبيق الحجوزات", en: "Booking App API" }, description: { ar: "واجهة REST لتطبيق حجوزات", en: "REST API for a booking app" }, owner: "Faisal Al-Otaibi", status: "active", updated: iso(-2) },
  { id: "P-5", org: "demo-dev", name: { ar: "مكتبة المصادقة", en: "Auth Library" }, description: { ar: "مكتبة مفتوحة المصدر صغيرة", en: "A small open-source library" }, owner: "Faisal Al-Otaibi", status: "active", updated: iso(-6) },
];

export const ASSETS: Asset[] = [
  { id: "AS-1", projectId: "P-1", name: "shop.example.test", type: "web", environment: "production", owner: "Laila Al-Harbi", criticality: "high" },
  { id: "AS-2", projectId: "P-1", name: "api.shop.example.test", type: "api", environment: "production", owner: "Omar Al-Qahtani", criticality: "critical" },
  { id: "AS-3", projectId: "P-1", name: "shop-staging.example.test", type: "web", environment: "staging", owner: "Omar Al-Qahtani", criticality: "low" },
  { id: "AS-4", projectId: "P-2", name: "hr.example.test", type: "web", environment: "production", owner: "Omar Al-Qahtani", criticality: "high" },
  { id: "AS-5", projectId: "P-2", name: "hr-files bucket", type: "cloud", environment: "production", owner: "Laila Al-Harbi", criticality: "medium" },
  { id: "AS-6", projectId: "P-3", name: "delivery-android", type: "mobile", environment: "production", owner: "Laila Al-Harbi", criticality: "medium" },
  { id: "AS-7", projectId: "P-3", name: "delivery-backend repo", type: "repo", environment: "staging", owner: "Omar Al-Qahtani", criticality: "medium" },
  { id: "AS-8", projectId: "P-4", name: "booking-api.example.test", type: "api", environment: "staging", owner: "Faisal Al-Otaibi", criticality: "high" },
  { id: "AS-9", projectId: "P-5", name: "auth-lib repo", type: "repo", environment: "staging", owner: "Faisal Al-Otaibi", criticality: "medium" },
];

export const FINDINGS: Finding[] = [
  { id: "F-1", projectId: "P-1", assetId: "AS-2", severity: "critical", status: "in_progress", verification: "not_requested", due: iso(4),
    title: { ar: "نقطة وصول لا تتحقق من ملكية الطلب (عينة)", en: "Endpoint does not check order ownership (sample)" },
    detail: { ar: "مثال توضيحي لنتيجة من نوع التحكم بالوصول. هذه بيانات تجريبية.", en: "Illustrative access-control finding. This is demo data." } },
  { id: "F-2", projectId: "P-1", assetId: "AS-1", severity: "high", status: "open", verification: "not_requested", due: iso(9),
    title: { ar: "ترويسات أمان ناقصة (عينة)", en: "Missing security headers (sample)" },
    detail: { ar: "مثال توضيحي لترويسات HTTP غير مضبوطة. بيانات تجريبية.", en: "Illustrative unset HTTP headers. Demo data." } },
  { id: "F-3", projectId: "P-1", assetId: "AS-1", severity: "medium", status: "resolved", verification: "pending", due: iso(-2),
    title: { ar: "ملف تعريف الارتباط بلا علامة Secure (عينة)", en: "Session cookie without Secure flag (sample)" },
    detail: { ar: "تم الإصلاح وبانتظار التحقق. بيانات تجريبية.", en: "Fixed and awaiting verification. Demo data." } },
  { id: "F-4", projectId: "P-1", assetId: "AS-3", severity: "low", status: "verified", verification: "passed", due: iso(-20),
    title: { ar: "رسالة خطأ تفصيلية في بيئة التجربة (عينة)", en: "Verbose error message in staging (sample)" },
    detail: { ar: "تم التحقق من المعالجة. بيانات تجريبية.", en: "Remediation verified. Demo data." } },
  { id: "F-5", projectId: "P-2", assetId: "AS-4", severity: "high", status: "open", verification: "not_requested", due: iso(2),
    title: { ar: "غياب حد لمحاولات الدخول (عينة)", en: "No limit on login attempts (sample)" },
    detail: { ar: "مثال توضيحي. بيانات تجريبية.", en: "Illustrative example. Demo data." } },
  { id: "F-6", projectId: "P-2", assetId: "AS-5", severity: "medium", status: "in_progress", verification: "not_requested", due: iso(12),
    title: { ar: "صلاحيات واسعة على حاوية الملفات (عينة)", en: "Broad permissions on file bucket (sample)" },
    detail: { ar: "مثال توضيحي. بيانات تجريبية.", en: "Illustrative example. Demo data." } },
  { id: "F-7", projectId: "P-2", assetId: "AS-4", severity: "low", status: "resolved", verification: "failed", due: iso(-5),
    title: { ar: "عنوان الصفحة يكشف اسم الإصدار (عينة)", en: "Page footer discloses version (sample)" },
    detail: { ar: "فشل التحقق ويحتاج إعادة إصلاح. بيانات تجريبية.", en: "Verification failed; needs another fix. Demo data." } },
  { id: "F-8", projectId: "P-3", assetId: "AS-6", severity: "medium", status: "open", verification: "not_requested", due: iso(20),
    title: { ar: "تخزين محلي غير مشفر لبيانات الجلسة (عينة)", en: "Unencrypted local storage of session data (sample)" },
    detail: { ar: "مثال توضيحي. بيانات تجريبية.", en: "Illustrative example. Demo data." } },
  { id: "F-9", projectId: "P-3", assetId: "AS-7", severity: "high", status: "open", verification: "not_requested", due: iso(7),
    title: { ar: "سر مضمّن في الكود (عينة)", en: "Hard-coded secret in code (sample)" },
    detail: { ar: "مثال توضيحي. بيانات تجريبية.", en: "Illustrative example. Demo data." } },
  { id: "F-10", projectId: "P-4", assetId: "AS-8", severity: "high", status: "in_progress", verification: "not_requested", due: iso(5),
    title: { ar: "نقطة وصول تعرض معرفات متسلسلة (عينة)", en: "Endpoint exposes sequential identifiers (sample)" },
    detail: { ar: "مثال توضيحي. بيانات تجريبية.", en: "Illustrative example. Demo data." } },
  { id: "F-11", projectId: "P-4", assetId: "AS-8", severity: "low", status: "resolved", verification: "pending", due: iso(-1),
    title: { ar: "تفاصيل زائدة في استجابة الخطأ (عينة)", en: "Excess detail in error response (sample)" },
    detail: { ar: "بانتظار إعادة الاختبار. بيانات تجريبية.", en: "Awaiting retest. Demo data." } },
  { id: "F-12", projectId: "P-5", assetId: "AS-9", severity: "medium", status: "open", verification: "not_requested", due: iso(14),
    title: { ar: "مقارنة غير ثابتة الزمن للرموز (عينة)", en: "Non-constant-time token comparison (sample)" },
    detail: { ar: "مثال توضيحي. بيانات تجريبية.", en: "Illustrative example. Demo data." } },
];

export const TASKS: Task[] = [
  { id: "T-1", projectId: "P-1", title: { ar: "إضافة فحص الملكية في نقطة الطلبات", en: "Add ownership check to the orders endpoint" }, assignee: "Omar Al-Qahtani", due: iso(3), status: "doing", findingId: "F-1" },
  { id: "T-2", projectId: "P-1", title: { ar: "ضبط ترويسات الأمان في الخادم", en: "Configure security headers on the server" }, assignee: "Laila Al-Harbi", due: iso(7), status: "todo", findingId: "F-2" },
  { id: "T-3", projectId: "P-1", title: { ar: "رفع دليل إصلاح ملف تعريف الارتباط", en: "Upload evidence for the cookie fix" }, assignee: "Omar Al-Qahtani", due: iso(1), status: "todo", findingId: "F-3" },
  { id: "T-4", projectId: "P-2", title: { ar: "تطبيق حد محاولات الدخول", en: "Apply a login attempt limit" }, assignee: "Omar Al-Qahtani", due: iso(2), status: "todo", findingId: "F-5" },
  { id: "T-5", projectId: "P-2", title: { ar: "تقليل صلاحيات الحاوية", en: "Reduce bucket permissions" }, assignee: "Laila Al-Harbi", due: iso(10), status: "doing", findingId: "F-6" },
  { id: "T-6", projectId: "P-2", title: { ar: "إعادة إصلاح عنوان الصفحة", en: "Redo the footer fix" }, assignee: "Omar Al-Qahtani", due: iso(-1), status: "todo", findingId: "F-7" },
  { id: "T-7", projectId: "P-3", title: { ar: "نقل السر إلى متغيرات البيئة", en: "Move the secret to environment variables" }, assignee: "Laila Al-Harbi", due: iso(5), status: "todo", findingId: "F-9" },
  { id: "T-8", projectId: "P-1", title: { ar: "مراجعة أدلة الربع السابق", en: "Review last quarter's evidence" }, assignee: "Laila Al-Harbi", due: iso(-4), status: "done" },
  { id: "T-9", projectId: "P-4", title: { ar: "استبدال المعرفات المتسلسلة بمعرفات عشوائية", en: "Replace sequential IDs with random ones" }, assignee: "Faisal Al-Otaibi", due: iso(4), status: "doing", findingId: "F-10" },
  { id: "T-10", projectId: "P-4", title: { ar: "طلب إعادة اختبار لرسائل الخطأ", en: "Request retest for error messages" }, assignee: "Faisal Al-Otaibi", due: iso(2), status: "todo", findingId: "F-11" },
  { id: "T-11", projectId: "P-5", title: { ar: "استخدام مقارنة ثابتة الزمن", en: "Use constant-time comparison" }, assignee: "Faisal Al-Otaibi", due: iso(13), status: "todo", findingId: "F-12" },
];

export const EVIDENCE: Evidence[] = [
  { id: "E-1", projectId: "P-1", findingId: "F-3", name: "cookie-flags-after-fix.png", kind: "screenshot", uploadedBy: "Omar Al-Qahtani", date: iso(-2) },
  { id: "E-2", projectId: "P-1", findingId: "F-4", name: "staging-error-page.png", kind: "screenshot", uploadedBy: "Laila Al-Harbi", date: iso(-22) },
  { id: "E-3", projectId: "P-1", findingId: "F-4", name: "error-handler-config.txt", kind: "config", uploadedBy: "Omar Al-Qahtani", date: iso(-21) },
  { id: "E-4", projectId: "P-2", findingId: "F-7", name: "footer-after-change.png", kind: "screenshot", uploadedBy: "Omar Al-Qahtani", date: iso(-5) },
  { id: "E-5", projectId: "P-2", name: "access-review-notes.md", kind: "note", uploadedBy: "Laila Al-Harbi", date: iso(-8) },
  { id: "E-6", projectId: "P-4", findingId: "F-11", name: "error-response-sample.json", kind: "log", uploadedBy: "Faisal Al-Otaibi", date: iso(-1) },
  { id: "E-7", projectId: "P-4", name: "id-format-change.diff", kind: "log", uploadedBy: "Faisal Al-Otaibi", date: iso(-3) },
];

export const REPORTS: Report[] = [
  { id: "R-1", projectId: "P-1", title: { ar: "ملخص الوضع الأمني، الربع الأخير", en: "Security posture summary, last quarter" }, kind: "summary", date: iso(-30), status: "final" },
  { id: "R-2", projectId: "P-1", title: { ar: "تقرير التحقق من المعالجة", en: "Remediation verification report" }, kind: "verification", date: iso(-3), status: "draft" },
  { id: "R-3", projectId: "P-2", title: { ar: "ملخص تنفيذي لبوابة الموارد البشرية", en: "HR Portal executive summary" }, kind: "executive", date: iso(-12), status: "final" },
  { id: "R-4", projectId: "P-4", title: { ar: "ملخص مراجعة الواجهة", en: "API review summary" }, kind: "summary", date: iso(-6), status: "final" },
  { id: "R-5", projectId: "P-4", title: { ar: "تقرير إعادة الاختبار", en: "Retest report" }, kind: "verification", date: iso(-1), status: "draft" },
];

export const MEMBERS: Member[] = [
  { id: "M-1", org: "demo-co", name: "Laila Al-Harbi", email: "company@demo.test", role: "admin", status: "active" },
  { id: "M-2", org: "demo-co", name: "Omar Al-Qahtani", email: "member@demo.test", role: "member", status: "active" },
  { id: "M-3", org: "demo-co", name: "Nada Al-Shehri", email: "nada@demo.test", role: "member", status: "active" },
  { id: "M-4", org: "demo-co", name: "Tariq Al-Ghamdi", email: "tariq@demo.test", role: "member", status: "invited" },
];

export const PERMISSION_KEYS: PermissionKey[] = [
  "manage_projects", "invite_members", "export_reports", "respond_quotes", "manage_billing", "delete_evidence",
];

export function defaultPermissions(): Record<PermissionKey, PermissionRule> {
  return {
    manage_projects: { mode: "admin", selected: [] },
    invite_members: { mode: "admin", selected: [] },
    export_reports: { mode: "all", selected: [] },
    respond_quotes: { mode: "selected", selected: ["M-2"] },
    manage_billing: { mode: "admin", selected: [] },
    delete_evidence: { mode: "selected", selected: ["M-2"] },
  };
}

export const NOTIFICATIONS: Notification[] = [
  { id: "N-1", kind: "task", forEmail: "company@demo.test", read: false, date: iso(0), href: "/app/tasks/", title: { ar: "مهمة جديدة أُسندت إليك", en: "A new task was assigned to you" }, body: { ar: "ضبط ترويسات الأمان في الخادم", en: "Configure security headers on the server" } },
  { id: "N-2", kind: "deadline", forEmail: "company@demo.test", read: false, date: iso(0), href: "/app/tasks/?due=soon", title: { ar: "موعد قريب", en: "Deadline approaching" }, body: { ar: "رفع دليل إصلاح ملف تعريف الارتباط يستحق غدًا", en: "Uploading the cookie-fix evidence is due tomorrow" } },
  { id: "N-3", kind: "verification", forEmail: "company@demo.test", read: false, date: iso(-1), href: "/app/risks/?verification=failed", title: { ar: "نتيجة تحقق", en: "Verification result" }, body: { ar: "لم يجتز التحقق: عنوان الصفحة يكشف اسم الإصدار", en: "Verification did not pass: page footer discloses version" } },
  { id: "N-4", kind: "project", forEmail: "company@demo.test", read: true, date: iso(-3), href: "/app/projects/", title: { ar: "تحديث مشروع", en: "Project update" }, body: { ar: "تم تحديث بوابة الموارد البشرية", en: "HR Portal was updated" } },
  { id: "N-5", kind: "quote", forEmail: "company@demo.test", read: true, date: iso(-6), href: "/app/billing/", title: { ar: "تحديث عرض السعر", en: "Quotation update" }, body: { ar: "تمت الموافقة على عرض مراجعة الواجهة", en: "The API review quotation was approved" } },
  { id: "N-6", kind: "quote", forEmail: "pending@demo.test", read: false, date: iso(-1), href: "/app/billing/", title: { ar: "طلبك قيد المراجعة", en: "Your request is under review" }, body: { ar: "سنراجع النطاق ونرسل لك عرضًا مفصلًا", en: "We will review the scope and send you a detailed quotation" } },
  { id: "N-7", kind: "task", forEmail: "dev@demo.test", read: false, date: iso(0), href: "/dev/findings/", title: { ar: "مهمة جديدة", en: "New task" }, body: { ar: "استبدال المعرفات المتسلسلة بمعرفات عشوائية", en: "Replace sequential IDs with random ones" } },
  { id: "N-8", kind: "verification", forEmail: "dev@demo.test", read: false, date: iso(-1), href: "/dev/evidence/", title: { ar: "طلب إعادة اختبار", en: "Retest requested" }, body: { ar: "رسائل الخطأ بانتظار إعادة الاختبار", en: "Error messages are awaiting retest" } },
  { id: "N-9", kind: "project", forEmail: "admin@demo.test", read: false, date: iso(0), href: "/admin/requests/", title: { ar: "طلب خدمة جديد", en: "New service request" }, body: { ar: "Noor Logistics أرسلت طلب مراجعة تطبيق ويب", en: "Noor Logistics submitted a web application review request" } },
];

export const QUOTES: Quote[] = [
  {
    id: "Q-1001", owner: "pending@demo.test", ownerName: "Noor Logistics (Demo)", serviceSlug: "web-application-security-review", status: "pending",
    estimate: 12000, needs: "Customer portal and tracking API. Three user roles. Preferred window: first week of next month.", created: iso(-1), paid: false,
    revisions: [{ no: 1, by: "customer", date: iso(-1), scope: "Customer portal and tracking API, three user roles", price: 12000, note: "Initial request with preliminary estimate" }],
    messages: [{ id: "QM-1", by: "customer", date: iso(-1), text: "We would like to review before our public launch." }],
  },
  {
    id: "Q-1002", owner: "company@demo.test", ownerName: "Al-Waha Trading (Demo)", serviceSlug: "api-security-review", status: "approved",
    estimate: 11200, needs: "Orders and payments API, about 40 endpoints.", created: iso(-14), paid: false,
    revisions: [
      { no: 1, by: "customer", date: iso(-14), scope: "Orders and payments API, about 40 endpoints", price: 11200, note: "Initial request" },
      { no: 2, by: "platform", date: iso(-10), scope: "Orders API, 32 endpoints listed in the attached documentation. Payment provider endpoints excluded.", price: 9800, note: "Scope clarified" },
    ],
    messages: [
      { id: "QM-2", by: "customer", date: iso(-14), text: "Please review the ordering API before the new release." },
      { id: "QM-3", by: "platform", date: iso(-10), text: "We narrowed the scope to the documented endpoints and excluded third-party payment endpoints." },
      { id: "QM-4", by: "customer", date: iso(-8), text: "Agreed. Please proceed." },
    ],
  },
  {
    id: "Q-1003", owner: "huda@sample.test", ownerName: "Dar Al-Ilm Academy (Demo)", serviceSlug: "cloud-identity-review", status: "negotiating",
    estimate: 9000, needs: "Two cloud accounts, about 60 users.", created: iso(-7), paid: false,
    revisions: [
      { no: 1, by: "customer", date: iso(-7), scope: "Two cloud accounts, about 60 users", price: 9000, note: "Initial request" },
      { no: 2, by: "platform", date: iso(-5), scope: "Two cloud accounts, up to 60 users, one review round", price: 8400, note: "Proposed fixed scope" },
      { no: 3, by: "customer", date: iso(-4), scope: "Two cloud accounts, up to 60 users, one review round plus a short walkthrough", price: 8000, note: "Counter offer" },
    ],
    messages: [{ id: "QM-5", by: "customer", date: iso(-4), text: "Could the walkthrough be included at this price?" }],
  },
  {
    id: "Q-1004", owner: "khaled@sample.test", ownerName: "Khaled Al-Mutairi", serviceSlug: "code-security-review", status: "expired",
    estimate: 8000, needs: "Small Django project, about 5k lines.", created: iso(-45), paid: false,
    revisions: [{ no: 1, by: "platform", date: iso(-44), scope: "Small Django project, about 5k lines", price: 7600, note: "Quotation valid for 14 days" }],
    messages: [],
  },
  {
    id: "Q-1005", owner: "huda@sample.test", ownerName: "Dar Al-Ilm Academy (Demo)", serviceSlug: "vendor-security-review", status: "rejected",
    estimate: 5000, needs: "Review of a learning platform vendor.", created: iso(-30), paid: false,
    revisions: [{ no: 1, by: "platform", date: iso(-28), scope: "Vendor documentation review", price: 5200, note: "Initial quotation" }],
    messages: [{ id: "QM-6", by: "customer", date: iso(-27), text: "We decided to postpone this review." }],
  },
];

export const ORDERS: Order[] = [
  { id: "O-2001", owner: "company@demo.test", kind: "subscription", itemId: "professional", title: { ar: "اشتراك المهنية الشهري", en: "Professional monthly subscription" }, amount: 3200, status: "active", date: iso(-100), simulated: true },
  { id: "O-2002", owner: "company@demo.test", kind: "one_time", itemId: "security-workshop", title: { ar: "ورشة أمنية", en: "Security Workshop" }, amount: 3500, status: "completed", date: iso(-60), simulated: true },
  { id: "O-2003", owner: "dev@demo.test", kind: "one_time", itemId: "security-consultation", title: { ar: "استشارة أمنية", en: "Security Consultation" }, amount: 900, status: "completed", date: iso(-40), simulated: true },
  { id: "O-2004", owner: "huda@sample.test", kind: "subscription", itemId: "essentials", title: { ar: "اشتراك الأساسية الشهري", en: "Essentials monthly subscription" }, amount: 1200, status: "active", date: iso(-90), simulated: true },
];

export const AUDIT: AuditEntry[] = [
  { id: "L-1", actor: "admin@demo.test", action: "quote.revise", target: "Q-1003", date: iso(-5) },
  { id: "L-2", actor: "admin@demo.test", action: "quote.approve", target: "Q-1002", date: iso(-9) },
  { id: "L-3", actor: "admin@demo.test", action: "quote.expire", target: "Q-1004", date: iso(-30) },
  { id: "L-4", actor: "admin@demo.test", action: "account.review", target: "A-03", date: iso(-8) },
];

export const ANALYTICS = {
  signups: [8, 11, 9, 14, 17, 15],
  revenue: [14200, 18600, 17100, 22800, 26400, 24900],
  months: [
    { ar: "يوليو", en: "Jul" }, { ar: "أغسطس", en: "Aug" }, { ar: "سبتمبر", en: "Sep" },
    { ar: "أكتوبر", en: "Oct" }, { ar: "نوفمبر", en: "Nov" }, { ar: "ديسمبر", en: "Dec" },
  ],
  serviceMix: [
    { slug: "web-application-security-review", value: 28 },
    { slug: "api-security-review", value: 19 },
    { slug: "security-baseline-assessment", value: 16 },
    { slug: "security-consultation", value: 14 },
    { slug: "security-workshop", value: 9 },
  ],
};

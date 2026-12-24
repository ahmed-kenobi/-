import type { L, PackageDef, ServiceDef } from "../types";

const common = {
  limitsAr: "نطاق العمل يُتفق عليه مسبقًا ويُوثَّق، ولا تشمل الخدمة أي ضمان للحماية.",
  limitsEn: "The scope is agreed and documented in advance. The service does not include any guarantee of protection.",
};
void common;

export const SERVICES: ServiceDef[] = [
  {
    slug: "security-baseline-assessment",
    group: "assessment",
    model: "custom",
    from: 4500,
    title: { ar: "تقييم خط الأساس الأمني", en: "Security Baseline Assessment" },
    summary: {
      ar: "نراجع وضعك الحالي، ونرتّب لك الفجوات حسب الأهمية.",
      en: "We review where you stand and rank the gaps by importance.",
    },
    purpose: {
      ar: "نعرف وش عندك من أصول وضوابط، ونحدد أهم الفجوات قبل خطة الإصلاح.",
      en: "We find out which assets and controls you have and pick the most urgent gaps before planning fixes.",
    },
    scope: [
      { ar: "جرد الأصول والأنظمة ضمن النطاق المتفق عليه", en: "Inventory of in-scope assets and systems" },
      { ar: "مراجعة الضوابط والممارسات الحالية مقابل ممارسات أمنية معروفة", en: "Review of current controls against recognised security practices" },
      { ar: "ترتيب الفجوات حسب الأثر والأولوية", en: "Gaps ranked by impact and priority" },
    ],
    suitable: { ar: "للشركات التي بدأت تهتم بالأمن أو تحتاج نقطة تقارن بها.", en: "Companies starting out on security or needing a baseline." },
    next: { ar: "أرسل طلبًا لنحدد النطاق ونعطيك تقديرًا أوليًا.", en: "Send a request so we can set the scope and give you a preliminary estimate." },
  },
  {
    slug: "cloud-identity-review",
    group: "review",
    model: "custom",
    from: 6500,
    title: { ar: "مراجعة السحابة والهوية", en: "Cloud & Identity Review" },
    summary: {
      ar: "نراجع حساباتك السحابية وصلاحيات كل مستخدم، ونرتّب لك التوصيات.",
      en: "We check your cloud accounts and each user's permissions, then rank what to fix.",
    },
    purpose: {
      ar: "نتأكد أن كل شخص يصل فقط لما يحتاجه، وأن الإعدادات الحساسة موثقة.",
      en: "We check that each person only has the access they need and sensitive settings are documented.",
    },
    scope: [
      { ar: "مراجعة الحسابات والأدوار والصلاحيات", en: "Review of accounts, roles and permissions" },
      { ar: "مراجعة إعدادات المصادقة والوصول", en: "Review of authentication and access settings" },
      { ar: "توصيات مرتبة بالأولوية", en: "Prioritised recommendations" },
    ],
    suitable: { ar: "الفرق التي تستخدم خدمات سحابية وتدير عدة مستخدمين.", en: "Teams that use cloud services and manage several users." },
    next: { ar: "حدد المنصة السحابية وعدد الحسابات في طلبك.", en: "State the cloud platform and number of accounts in your request." },
  },
  {
    slug: "web-application-security-review",
    group: "review",
    model: "custom",
    from: 7500,
    title: { ar: "مراجعة أمن تطبيقات الويب", en: "Web Application Security Review" },
    summary: {
      ar: "نراجع تطبيق الويب ضمن نطاق ووقت نتفق عليهما.",
      en: "We review your web app within an agreed scope and time window.",
    },
    purpose: {
      ar: "نحدد مخاطر التطبيق ونساعد فريقك يفهمها ويرتّب إصلاحها.",
      en: "We find the app's risks and help your team understand them and order the fixes.",
    },
    scope: [
      { ar: "المسارات والوظائف المحددة في اتفاق النطاق", en: "Routes and functions named in the scope agreement" },
      { ar: "الاستثناءات والفترة الزمنية مكتوبة مسبقًا", en: "Exclusions and time window written down in advance" },
      { ar: "تقرير بالنتائج مع أدلة وخطوات إصلاح مقترحة", en: "A report of findings with evidence and suggested fixes" },
    ],
    suitable: { ar: "المتاجر والمنصات وتطبيقات الويب الداخلية.", en: "Online stores, platforms and internal web apps." },
    next: { ar: "أرسل رابط الهدف والفترة المناسبة لك.", en: "Send the target URL and your preferred time window." },
  },
  {
    slug: "api-security-review",
    group: "review",
    model: "custom",
    from: 7000,
    title: { ar: "مراجعة أمن واجهات API", en: "API Security Review" },
    summary: {
      ar: "نراجع واجهات البرمجة: تسجيل الهوية والصلاحيات والتعامل مع المدخلات.",
      en: "We review your APIs: authentication, permissions and input handling.",
    },
    purpose: {
      ar: "نتأكد أن كل نقطة وصول تتحقق من الهوية والصلاحية وتتعامل مع البيانات بحذر.",
      en: "We check that every endpoint verifies identity and permission and handles data with care.",
    },
    scope: [
      { ar: "نقاط الوصول المحددة في وثائق الواجهة", en: "Endpoints named in the API documentation" },
      { ar: "منطق الصلاحيات بين المستخدمين", en: "Permission logic between users" },
      { ar: "ملاحظات قابلة للتنفيذ لفريق التطوير", en: "Actionable notes for the development team" },
    ],
    suitable: { ar: "فرق المنتجات التي تقدم واجهات للتطبيقات أو للشركاء.", en: "Product teams exposing APIs to apps or partners." },
    next: { ar: "أرفق وثائق الواجهة أو وصفًا لنقاط الوصول.", en: "Attach API documentation or describe the endpoints." },
  },
  {
    slug: "code-security-review",
    group: "review",
    model: "custom",
    from: 8000,
    title: { ar: "مراجعة أمن الكود", en: "Code Security Review" },
    summary: {
      ar: "نقرأ الكود ونبحث عن أخطاء تعرّض التطبيق للخطر.",
      en: "We read your source code for mistakes that put the app at risk.",
    },
    purpose: {
      ar: "تكتشف المشكلات بدري، ويتعلم الفريق كتابة كود أأمن.",
      en: "You catch problems early and your team learns to write safer code.",
    },
    scope: [
      { ar: "المستودعات والمجلدات المتفق عليها", en: "Agreed repositories and folders" },
      { ar: "أنماط الإدخال والمصادقة وإدارة الأسرار", en: "Input handling, authentication and secrets management patterns" },
      { ar: "ملاحظات مرتبطة بأسطر الكود", en: "Notes tied to specific lines of code" },
    ],
    suitable: { ar: "المطورون والفرق الصغيرة قبل الإصدار.", en: "Developers and small teams before a release." },
    next: { ar: "حدد اللغة وحجم الكود التقريبي.", en: "State the language and approximate code size." },
  },
  {
    slug: "security-architecture-review",
    group: "review",
    model: "custom",
    from: 9000,
    title: { ar: "مراجعة البنية الأمنية", en: "Security Architecture Review" },
    summary: {
      ar: "نقيّم تصميم النظام، ومن يثق بمن، وكيف تنتقل البيانات.",
      en: "We assess your system design, trust boundaries and data flow.",
    },
    purpose: {
      ar: "تقلل المخاطر وأنت تصمم، قبل ما تحتاج تصلحها بعد البناء.",
      en: "You cut risk at design time instead of fixing it after building.",
    },
    scope: [
      { ar: "مخططات النظام وتدفق البيانات", en: "System diagrams and data flows" },
      { ar: "حدود الثقة ونقاط التكامل", en: "Trust boundaries and integration points" },
      { ar: "توصيات تصميمية مرتبة", en: "Ordered design recommendations" },
    ],
    suitable: { ar: "الأنظمة الجديدة أو التي ستتوسع قريبًا.", en: "New systems or those about to grow." },
    next: { ar: "أرفق مخطط النظام إن وجد.", en: "Attach your system diagram if you have one." },
  },
  {
    slug: "security-retest",
    group: "verification",
    model: "one_time",
    from: 1800,
    title: { ar: "إعادة الاختبار الأمني", en: "Security Retest" },
    summary: {
      ar: "نعيد فحص النتائج السابقة ونتأكد أنها انعالجت، ضمن نفس النطاق.",
      en: "We recheck earlier findings, within the same scope, to confirm they were fixed.",
    },
    purpose: {
      ar: "تعرف بالتوثيق وش انصلح ووش باقي.",
      en: "You get a written record of what was fixed and what remains.",
    },
    scope: [
      { ar: "النتائج المحددة من تقرير سابق فقط", en: "Only the findings listed from a previous report" },
      { ar: "تحديث حالة كل نتيجة", en: "A status update for each finding" },
      { ar: "تقرير موجز بنتيجة التحقق", en: "A short verification report" },
    ],
    suitable: { ar: "من أنهى إصلاحات بعد مراجعة سابقة.", en: "Teams that finished fixes after an earlier review." },
    next: { ar: "اختر الخدمة وأرسل رقم التقرير السابق.", en: "Choose the service and send the previous report reference." },
  },
  {
    slug: "remediation-verification",
    group: "verification",
    model: "one_time",
    from: 2200,
    title: { ar: "التحقق من المعالجة", en: "Remediation Verification" },
    summary: {
      ar: "نراجع الأدلة التي يقدمها فريقك ونتأكد أن الإصلاح كامل.",
      en: "We review your team's evidence to confirm the fix is complete.",
    },
    purpose: {
      ar: "توثّق الإصلاح بأدلة يمكن مراجعتها بدون إعادة الفحص كامل.",
      en: "Record fixes with checkable evidence, without a full retest.",
    },
    scope: [
      { ar: "مراجعة الأدلة: صور، سجلات، إعدادات", en: "Review of evidence: screenshots, logs, configuration" },
      { ar: "ملاحظات على ما ينقص الدليل", en: "Notes on what the evidence is missing" },
      { ar: "قرار تحقق لكل بند", en: "A verification decision per item" },
    ],
    suitable: { ar: "الفرق التي لديها أدلة جاهزة وتحتاج مراجعة مستقلة.", en: "Teams with evidence ready that need an independent review." },
    next: { ar: "اشترِ الخدمة ثم ارفع الأدلة من مساحة العمل.", en: "Purchase the service, then upload evidence from your workspace." },
  },
  {
    slug: "security-improvement-plan",
    group: "advisory",
    model: "custom",
    from: 5500,
    title: { ar: "خطة التحسين الأمني", en: "Security Improvement Plan" },
    summary: {
      ar: "خطة فيها الأولويات والمسؤولين والمواعيد.",
      en: "A plan with priorities, owners and dates.",
    },
    purpose: {
      ar: "نحوّل النتائج والتوصيات إلى مهام يقدر فريقك ينفذها.",
      en: "We turn findings and recommendations into tasks your team can do.",
    },
    scope: [
      { ar: "ترتيب الإجراءات حسب الأثر والجهد", en: "Actions ordered by impact and effort" },
      { ar: "تحديد مسؤول وموعد لكل بند", en: "An owner and a date for each item" },
      { ar: "مراحل مقترحة للتنفيذ", en: "Suggested implementation phases" },
    ],
    suitable: { ar: "بعد تقييم أو مراجعة، أو عند وجود قائمة طويلة من الملاحظات.", en: "After an assessment or review, or when you hold a long list of notes." },
    next: { ar: "أرسل ملخص النتائج الحالية.", en: "Send a summary of your current findings." },
  },
  {
    slug: "security-change-review",
    group: "review",
    model: "custom",
    from: 3000,
    title: { ar: "مراجعة التغييرات الأمنية", en: "Security Change Review" },
    summary: {
      ar: "نراجع أمان تغيير محدد في النظام قبل نشره.",
      en: "We review the security of a specific change before release.",
    },
    purpose: {
      ar: "تقلل مفاجآت ما بعد النشر.",
      en: "Fewer surprises after release.",
    },
    scope: [
      { ar: "وصف التغيير والمكونات المتأثرة", en: "Description of the change and the affected components" },
      { ar: "قائمة تحقق أمنية للتغيير", en: "A security checklist for the change" },
      { ar: "رأي مكتوب بالملاحظات قبل النشر", en: "A written opinion with notes before release" },
    ],
    suitable: { ar: "فرق التطوير ذات الإصدارات المتكررة.", en: "Development teams with frequent releases." },
    next: { ar: "صف التغيير والموعد المخطط للنشر.", en: "Describe the change and the planned release date." },
  },
  {
    slug: "pre-launch-security-review",
    group: "review",
    model: "custom",
    from: 8500,
    title: { ar: "مراجعة ما قبل الإطلاق", en: "Pre-Launch Security Review" },
    summary: {
      ar: "فحص أخير قبل إطلاق منتج أو ميزة كبيرة.",
      en: "A last check before you launch a product or major feature.",
    },
    purpose: {
      ar: "تعرف أهم المخاطر، وتصلحها أو تقبلها قبل وصول المستخدمين.",
      en: "Know the main risks and fix or accept them before users arrive.",
    },
    scope: [
      { ar: "النطاق والفترة قبل تاريخ الإطلاق", en: "Scope and time window ahead of the launch date" },
      { ar: "مراجعة المسارات الحرجة للمنتج", en: "Review of the product's critical paths" },
      { ar: "قائمة بالبنود المفتوحة وقرار الإطلاق على مسؤولية العميل", en: "A list of open items; the launch decision remains the customer's" },
    ],
    suitable: { ar: "المنتجات التي لها موعد إطلاق محدد.", en: "Products with a fixed launch date." },
    next: { ar: "أرسل تاريخ الإطلاق ورابط البيئة التجريبية.", en: "Send the launch date and the staging link." },
  },
  {
    slug: "security-consultation",
    group: "advisory",
    model: "one_time",
    from: 900,
    title: { ar: "استشارة أمنية", en: "Security Consultation" },
    summary: {
      ar: "جلسة محددة المدة نجيب فيها عن أسئلتك الأمنية.",
      en: "A fixed-length session to answer your security questions.",
    },
    purpose: {
      ar: "رأي مختص في سؤال أو قرار محدد بدون مشروع كامل.",
      en: "An expert view on one question or decision, without a full project.",
    },
    scope: [
      { ar: "جلسة واحدة بمدة محددة مسبقًا", en: "A single session of pre-agreed length" },
      { ar: "ملخص مكتوب بعد الجلسة", en: "A written summary after the session" },
      { ar: "أسئلة تُرسل مسبقًا", en: "Questions sent in advance" },
    ],
    suitable: { ar: "الأفراد والفرق الصغيرة.", en: "Individuals and small teams." },
    next: { ar: "اشترِ الجلسة واذكر أسئلتك.", en: "Purchase the session and list your questions." },
  },
  {
    slug: "executive-security-consultation",
    group: "advisory",
    model: "one_time",
    from: 1600,
    title: { ar: "استشارة أمنية تنفيذية", en: "Executive Security Consultation" },
    summary: {
      ar: "جلسة موجهة للإدارة العليا عن المخاطر والقرارات والأولويات.",
      en: "A session for senior management on risks, decisions and priorities.",
    },
    purpose: {
      ar: "نشرح الوضع الأمني بلغة الأعمال، ونحدد ما يحتاج قرارًا.",
      en: "We explain your security in business terms and point out what needs a decision.",
    },
    scope: [
      { ar: "عرض مبسط للمخاطر والخيارات", en: "A plain-language view of risks and options" },
      { ar: "نقاش القرارات المطلوبة", en: "Discussion of the decisions required" },
      { ar: "ملخص تنفيذي مكتوب", en: "A written executive summary" },
    ],
    suitable: { ar: "المدراء التنفيذيون ومجالس الإدارة.", en: "Executives and boards." },
    next: { ar: "اشترِ الجلسة وحدد الحضور.", en: "Purchase the session and name the attendees." },
  },
  {
    slug: "security-design-consultation",
    group: "advisory",
    model: "one_time",
    from: 1400,
    title: { ar: "استشارة التصميم الأمني", en: "Security Design Consultation" },
    summary: {
      ar: "نقاش مباشر حول تصميم ميزة أو نظام قبل التنفيذ.",
      en: "A direct discussion about the design of a feature or system before building it.",
    },
    purpose: {
      ar: "تتخذ قرارات تصميم أأمن من البداية.",
      en: "Make safer design decisions from the start.",
    },
    scope: [
      { ar: "مناقشة مخطط أو وصف للتصميم", en: "Discussion of a diagram or design description" },
      { ar: "خيارات بديلة وملاحظات أمنية", en: "Alternative options and security notes" },
      { ar: "ملخص مكتوب", en: "A written summary" },
    ],
    suitable: { ar: "المطورون ومهندسو الأنظمة.", en: "Developers and system engineers." },
    next: { ar: "اشترِ الجلسة وأرفق التصميم.", en: "Purchase the session and attach the design." },
  },
  {
    slug: "security-workshop",
    group: "workshop",
    model: "one_time",
    from: 3500,
    title: { ar: "ورشة أمنية", en: "Security Workshop" },
    summary: {
      ar: "ورشة تفاعلية عن أساسيات الأمن لفريقك.",
      en: "A hands-on workshop on security basics for your team.",
    },
    purpose: {
      ar: "يصير عند الفريق فهم مشترك للمخاطر وكيف يقللها.",
      en: "Your team gets a shared understanding of risks and how to reduce them.",
    },
    scope: [
      { ar: "جلسة جماعية بمحتوى يناسب فريقك", en: "A group session with content suited to your team" },
      { ar: "تمارين عملية", en: "Practical exercises" },
      { ar: "مواد مرجعية بعد الورشة", en: "Reference material after the workshop" },
    ],
    suitable: { ar: "فرق التطوير والعمليات والموظفون.", en: "Development, operations and general staff." },
    next: { ar: "اشترِ الورشة وحدد حجم الفريق.", en: "Purchase the workshop and state the team size." },
  },
  {
    slug: "incident-readiness-workshop",
    group: "workshop",
    model: "one_time",
    from: 4200,
    title: { ar: "ورشة الجاهزية للحوادث", en: "Incident Readiness Workshop" },
    summary: {
      ar: "نجهز فريقك للتعامل بترتيب مع حادثة أمنية.",
      en: "We prepare your team to handle a security incident in an orderly way.",
    },
    purpose: {
      ar: "توضيح الأدوار وخطوات الاستجابة والتواصل قبل وقوع الحادثة. الخدمة ليست مركز عمليات ولا مراقبة على مدار الساعة.",
      en: "Clarify roles, response steps and communication before an incident happens. This is not a SOC and not 24/7 monitoring.",
    },
    scope: [
      { ar: "مناقشة سيناريوهات افتراضية", en: "Discussion of hypothetical scenarios" },
      { ar: "مسودة خطوات الاستجابة الأولية", en: "A draft of initial response steps" },
      { ar: "قائمة نقاط تواصل مقترحة", en: "A suggested contact list structure" },
    ],
    suitable: { ar: "الشركات التي لم توثق خطة للحوادث.", en: "Companies without a documented incident plan." },
    next: { ar: "اشترِ الورشة وحدد المشاركين.", en: "Purchase the workshop and name participants." },
  },
  {
    slug: "vendor-security-review",
    group: "review",
    model: "custom",
    from: 5000,
    title: { ar: "مراجعة أمن الموردين", en: "Vendor Security Review" },
    summary: {
      ar: "نقيّم معلومات وضمانات الأمن عند المورد قبل ما تعتمد عليه.",
      en: "We assess a vendor's security information and assurances before you rely on them.",
    },
    purpose: {
      ar: "تعرف المخاطر التي ممكن تدخل عليك من طرف ثالث.",
      en: "See the risks a third party could bring into your environment.",
    },
    scope: [
      { ar: "مراجعة المستندات والإجابات التي يقدمها المورد", en: "Review of the documents and answers the vendor provides" },
      { ar: "ملخص المخاطر والأسئلة المفتوحة", en: "Summary of risks and open questions" },
      { ar: "توصية بالمتابعة", en: "A follow-up recommendation" },
    ],
    suitable: { ar: "الشركات التي تعتمد على موردين يتعاملون مع بياناتها.", en: "Companies relying on vendors that handle their data." },
    next: { ar: "أرسل اسم المورد والمستندات المتاحة.", en: "Send the vendor name and available documents." },
  },
];

export const PACKAGES: PackageDef[] = [
  {
    id: "essentials",
    name: { ar: "الأساسية", en: "Essentials" },
    tagline: { ar: "لفريق صغير بدأ ينظّم أمنه", en: "For a small team starting to organise security" },
    monthly: 1200,
    features: [
      { ar: "مساحة عمل واحدة ومشروعان", en: "One workspace and two projects" },
      { ar: "تتبع النتائج والمهام والأدلة", en: "Track findings, tasks and evidence" },
      { ar: "تقارير ملخصة", en: "Summary reports" },
    ],
  },
  {
    id: "professional",
    name: { ar: "المهنية", en: "Professional" },
    tagline: { ar: "لشركة بعدة مشاريع وفريق متعاون", en: "For a company with several projects and a collaborating team" },
    monthly: 3200,
    highlight: true,
    features: [
      { ar: "حتى عشرة مشاريع", en: "Up to ten projects" },
      { ar: "تحليل المخاطر وتقارير تنفيذية", en: "Risk analysis and executive reports" },
      { ar: "صلاحيات تشغيلية قابلة للضبط", en: "Configurable operational permissions" },
    ],
  },
  {
    id: "organization",
    name: { ar: "المنظمة", en: "Organization" },
    tagline: { ar: "لمؤسسة تحتاج نطاقًا أوسع", en: "For an organisation needing a wider scope" },
    monthly: 6800,
    features: [
      { ar: "مشاريع وأعضاء بحدود أعلى", en: "Higher project and member limits" },
      { ar: "مراجعات دورية ضمن نطاق متفق عليه", en: "Periodic reviews within an agreed scope" },
      { ar: "تنسيق مع فريق SECURY", en: "Coordination with the SECURY team" },
    ],
  },
];

export const GROUPS: Record<ServiceDef["group"], { ar: string; en: string }> = {
  assessment: { ar: "التقييم", en: "Assessment" },
  review: { ar: "المراجعات", en: "Reviews" },
  advisory: { ar: "الاستشارات والتخطيط", en: "Advisory & planning" },
  verification: { ar: "التحقق وإعادة الاختبار", en: "Verification & retest" },
  workshop: { ar: "الورش", en: "Workshops" },
};

export function serviceBySlug(slug: string): ServiceDef | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

/** بكجين المطورين والأفراد. الأسعار تجريبية. */
export interface BundleDef { id: string; name: L; tagline: L; monthly: number; services: string[]; exclusive?: L }
export const BUNDLES: BundleDef[] = [
  {
    id: "bundle-basic",
    name: { ar: "البكج الأساسي", en: "Basic bundle" },
    tagline: { ar: "نصف خدمات المطورين الأساسية", en: "Half of the core developer services" },
    monthly: 450,
    services: ["code-security-review", "api-security-review", "security-retest"],
  },
  {
    id: "bundle-all",
    name: { ar: "البكج الشامل", en: "All-inclusive bundle" },
    tagline: { ar: "كل خدمات المطورين مع ميزة حصرية", en: "All developer services plus one exclusive feature" },
    monthly: 900,
    services: ["code-security-review", "api-security-review", "security-retest", "web-application-security-review", "security-change-review", "pre-launch-security-review"],
    exclusive: { ar: "جلسة شهرية مباشرة مع مراجِع أمني", en: "A monthly live session with a security reviewer" },
  },
];

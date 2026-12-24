/**
 * Mock implementation of the API contract. Simulates auth, quotations, checkout and workspaces
 * entirely in the browser. No request leaves the machine and no payment is ever processed.
 */
import { DEMO_MFA_CODE, DEMO_USERS, defaultPermissions, ANALYTICS, iso } from "../lib/data/seed";
import { serviceBySlug, PACKAGES, BUNDLES } from "../lib/data/services";
import { getExtra, resetExtra, update } from "../lib/extra";
import { canDo } from "../lib/perm";
import type { Notification, PermissionKey, Quote, Session } from "../lib/types";
import type { Api } from "./contract";
import { commit, getDb, nextId, resetDb } from "./mockDb";

const wait = (ms = 120) => new Promise<void>((r) => setTimeout(r, ms));
const SIZE_FACTOR = { small: 1, medium: 1.6, large: 2.4 } as const;

function me(): Session {
  const s = getDb().session;
  if (!s || !s.mfaPassed) throw new Error("unauthenticated");
  return s;
}
function orgProjectIds(s: Session): string[] {
  return getDb().projects.filter((p) => p.org === s.orgKey).map((p) => p.id);
}
function orgRules(s: Session) {
  const d = getDb();
  if (!d.permissions[s.orgKey]) d.permissions[s.orgKey] = defaultPermissions();
  return d.permissions[s.orgKey];
}
function assertCan(key: PermissionKey) {
  const s = me();
  const d = getDb();
  const members = d.members.filter((m) => m.org === s.orgKey);
  if (s.workspace === "company" && !canDo(key, s, orgRules(s), members)) throw new Error("forbidden");
}
function notify(forEmail: string, kind: Notification["kind"], title: Notification["title"], body: Notification["body"], href?: string) {
  getDb().notifications.unshift({ id: nextId("N"), kind, forEmail, title, body, date: iso(0), read: false, href });
}
function log(action: string, target: string) {
  const s = getDb().session;
  getDb().audit.unshift({ id: nextId("L"), actor: s?.email ?? "system", action, target, date: iso(0) });
}
function setAccountState(email: string, state: "new" | "pending" | "active") {
  const d = getDb();
  const a = d.accounts.find((x) => x.email === email);
  if (a) a.state = state;
  if (d.session && d.session.email === email) d.session.accountState = state;
}
function quoteFind(id: string): Quote {
  const q = getDb().quotes.find((x) => x.id === id);
  if (!q) throw new Error("not_found");
  return q;
}
function ownQuote(id: string): Quote {
  const q = quoteFind(id);
  const s = me();
  if (s.workspace !== "admin" && q.owner !== s.email) throw new Error("not_found");
  return q;
}
function latest(q: Quote) {
  return q.revisions[q.revisions.length - 1];
}

export const mockApi: Api = {
  auth: {
    async session() {
      await wait(40);
      return getDb().session;
    },
    async login(email, password) {
      await wait();
      const key = email.trim().toLowerCase();
      if (!key || !password) throw new Error("invalid");
      const d = getDb();
      const demo = DEMO_USERS[key];
      if (demo) {
        d.session = { email: key, name: demo.name, mfaPassed: false, ...demo.session };
        // الدور ينقرأ من قائمة الأعضاء، عشان تغيير مدير المنصة له يظهر عند الدخول
        const mem = d.members.find((x) => x.email === key && x.org === d.session!.orgKey);
        if (mem) d.session.orgRole = mem.role;
      } else {
        const acc = d.accounts.find((a) => a.email === key);
        if (!acc) throw new Error("no_account");
        d.session = {
          email: key, name: acc.name, mfaPassed: false, workspace: acc.kind, orgRole: "admin",
          accountState: acc.state, onboarded: acc.state !== "new", orgName: acc.org, orgKey: key, registered: true,
        };
      }
      commit();
      return { mfaRequired: true };
    },
    async register(name, email, password) {
      await wait();
      const key = email.trim().toLowerCase();
      if (!name.trim() || !key || password.length < 8) throw new Error("invalid");
      const d = getDb();
      if (DEMO_USERS[key] || d.accounts.some((a) => a.email === key)) throw new Error("exists");
      d.accounts.unshift({ id: nextId("A"), name: name.trim(), email: key, kind: "developer", state: "new", created: iso(0) });
      d.session = {
        email: key, name: name.trim(), mfaPassed: false, workspace: "developer", orgRole: "admin",
        accountState: "new", onboarded: false, orgKey: key, registered: true,
      };
      log("account.register", key);
      commit();
      return { mfaRequired: true };
    },
    async verifyMfa(code) {
      await wait();
      const d = getDb();
      if (!d.session) throw new Error("unauthenticated");
      if (code.trim() !== DEMO_MFA_CODE) throw new Error("bad_code");
      d.session.mfaPassed = true;
      commit();
      return d.session;
    },
    async completeOnboarding(input) {
      await wait();
      const s = me();
      s.workspace = input.workspace;
      s.onboarded = true;
      s.orgName = input.workspace === "company" ? input.orgName || "My Company" : undefined;
      const a = getDb().accounts.find((x) => x.email === s.email);
      if (a) {
        a.kind = input.workspace;
        a.org = s.orgName;
      }
      if (input.workspace === "company") {
        getDb().members.push({ id: nextId("M"), org: s.orgKey, name: s.name, email: s.email, role: "admin", status: "active" });
      }
      commit();
      return s;
    },
    async updateProfile(name) {
      await wait();
      const s = me();
      if (!name.trim()) throw new Error("invalid");
      s.name = name.trim();
      const a = getDb().accounts.find((x) => x.email === s.email);
      if (a) a.name = s.name;
      const d2 = getDb();
      const me2 = me();
      for (const m of d2.members.filter((x) => x.email === me2.email)) {
        d2.tasks.forEach((t) => { if (t.assignee === m.name) t.assignee = me2.name; });
        m.name = me2.name;
      }
      commit();
      return s;
    },
    async logout() {
      await wait(40);
      getDb().session = null;
      commit();
    },
  },

  async estimate(slug, size) {
    await wait(60);
    const svc = serviceBySlug(slug);
    if (!svc) throw new Error("not_found");
    return Math.round((svc.from * SIZE_FACTOR[size]) / 100) * 100;
  },

  projects: {
    async list() {
      await wait();
      const s = me();
      return getDb().projects.filter((p) => p.org === s.orgKey);
    },
    async get(id) {
      await wait();
      const s = me();
      return getDb().projects.find((p) => p.id === id && p.org === s.orgKey);
    },
    async create(name, description) {
      await wait();
      assertCan("manage_projects");
      const s = me();
      if (!name.trim()) throw new Error("invalid");
      const p = { id: nextId("P"), org: s.orgKey, name: { ar: name, en: name }, description: { ar: description, en: description }, owner: s.name, status: "active" as const, updated: iso(0) };
      getDb().projects.unshift(p);
      commit();
      return p;
    },
  },

  assets: {
    async list() {
      await wait();
      const ids = orgProjectIds(me());
      return getDb().assets.filter((a) => ids.includes(a.projectId));
    },
    async create(projectId, name, type) {
      await wait();
      const s = me();
      if (!name.trim() || !orgProjectIds(s).includes(projectId)) throw new Error("invalid");
      const a = { id: nextId("AS"), projectId, name: name.trim(), type, environment: "production" as const, owner: s.name, criticality: "medium" as const };
      getDb().assets.push(a);
      commit();
      return a;
    },
  },

  findings: {
    async list() {
      await wait();
      const ids = orgProjectIds(me());
      return getDb().findings.filter((f) => ids.includes(f.projectId));
    },
    async setStatus(id, status) {
      await wait();
      const f = getDb().findings.find((x) => x.id === id);
      if (!f) throw new Error("not_found");
      f.status = status;
      if (status === "open" || status === "in_progress") f.verification = "not_requested";
      commit();
    },
    async requestVerification(id) {
      await wait();
      const f = getDb().findings.find((x) => x.id === id);
      if (!f) throw new Error("not_found");
      if (f.status !== "resolved") throw new Error("invalid");
      f.verification = "pending";
      notify(me().email, "verification", { ar: "تم تسجيل طلب التحقق", en: "Verification request recorded" }, { ar: f.title.ar, en: f.title.en });
      commit();
    },
    async create(projectId, title, severity) {
      await wait();
      const s = me();
      if (!title.trim() || !orgProjectIds(s).includes(projectId)) throw new Error("invalid");
      const asset = getDb().assets.find((a) => a.projectId === projectId);
      const f = {
        id: nextId("F"), projectId, assetId: asset?.id ?? "", severity, status: "open" as const, verification: "not_requested" as const, due: iso(14),
        title: { ar: title, en: title }, detail: { ar: "أُضيفت يدويًا", en: "Added manually" },
      };
      getDb().findings.unshift(f);
      commit();
      return f;
    },
  },

  tasks: {
    async list() {
      await wait();
      const ids = orgProjectIds(me());
      return getDb().tasks.filter((t) => ids.includes(t.projectId));
    },
    async setStatus(id, status) {
      await wait();
      const t = getDb().tasks.find((x) => x.id === id);
      if (!t) throw new Error("not_found");
      t.status = status;
      update((e) => { if (status === "done") e.doneAt[id] = new Date().toISOString(); else delete e.doneAt[id]; });
      commit();
    },
    async create(projectId, title, due) {
      await wait();
      const s = me();
      if (!title.trim() || !orgProjectIds(s).includes(projectId)) throw new Error("invalid");
      const t = { id: nextId("T"), projectId, title: { ar: title, en: title }, assignee: s.name, due: due || iso(7), status: "todo" as const };
      getDb().tasks.unshift(t);
      commit();
      return t;
    },
  },

  evidence: {
    async list() {
      await wait();
      const ids = orgProjectIds(me());
      return getDb().evidence.filter((e) => ids.includes(e.projectId));
    },
    async add(projectId, name, kind, findingId) {
      await wait();
      const s = me();
      if (!name.trim() || !orgProjectIds(s).includes(projectId)) throw new Error("invalid");
      const e = { id: nextId("E"), projectId, findingId, name: name.trim(), kind, uploadedBy: s.name, date: iso(0) };
      getDb().evidence.unshift(e);
      commit();
      return e;
    },
    async remove(id) {
      await wait();
      assertCan("delete_evidence");
      const d = getDb();
      d.evidence = d.evidence.filter((e) => e.id !== id);
      commit();
    },
  },

  reports: {
    async list() {
      await wait();
      const ids = orgProjectIds(me());
      return getDb().reports.filter((r) => ids.includes(r.projectId));
    },
    async generate(projectId, kind) {
      await wait(300);
      assertCan("export_reports");
      const s = me();
      const p = getDb().projects.find((x) => x.id === projectId && x.org === s.orgKey);
      if (!p) throw new Error("not_found");
      const label = { summary: { ar: "ملخص", en: "Summary" }, verification: { ar: "تحقق", en: "Verification" }, executive: { ar: "تنفيذي", en: "Executive" } }[kind];
      const r = { id: nextId("R"), projectId, kind, date: iso(0), status: "draft" as const, title: { ar: `${label.ar}: ${p.name.ar}`, en: `${label.en}: ${p.name.en}` } };
      getDb().reports.unshift(r);
      commit();
      return r;
    },
  },

  members: {
    async list() {
      await wait();
      const s = me();
      return getDb().members.filter((m) => m.org === s.orgKey);
    },
    async invite(email) {
      await wait();
      assertCan("invite_members");
      const s = me();
      const key = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(key)) throw new Error("invalid");
      const d = getDb();
      if (d.members.some((m) => m.org === s.orgKey && m.email === key)) throw new Error("exists");
      const m = { id: nextId("M"), org: s.orgKey, name: key.split("@")[0], email: key, role: "member" as const, status: "invited" as const };
      d.members.push(m);
      commit();
      return m;
    },
    async setRole(id, role) {
      await wait();
      const s = me();
      if (s.orgRole !== "admin") throw new Error("forbidden");
      const m = getDb().members.find((x) => x.id === id && x.org === s.orgKey);
      if (!m) throw new Error("not_found");
      m.role = role;
      commit();
    },
    async remove(id) {
      await wait();
      const s = me();
      if (s.orgRole !== "admin") throw new Error("forbidden");
      const d = getDb();
      const m = d.members.find((x) => x.id === id && x.org === s.orgKey);
      if (!m || m.email === s.email) throw new Error("invalid");
      d.members = d.members.filter((x) => x.id !== id);
      commit();
    },
  },

  permissions: {
    async get() {
      await wait(60);
      return orgRules(me());
    },
    async set(key, rule) {
      await wait();
      const s = me();
      if (s.orgRole !== "admin") throw new Error("forbidden");
      orgRules(s)[key] = rule;
      commit();
    },
  },

  notifications: {
    async list() {
      await wait(60);
      const s = me();
      return getDb().notifications.filter((n) => n.forEmail === s.email);
    },
    async markRead(id) {
      const n = getDb().notifications.find((x) => x.id === id);
      if (n) n.read = true;
      commit();
    },
    async markAllRead() {
      const s = me();
      getDb().notifications.forEach((n) => {
        if (n.forEmail === s.email) n.read = true;
      });
      commit();
    },
  },

  quotes: {
    async list() {
      await wait();
      const s = me();
      return getDb().quotes.filter((q) => q.owner === s.email);
    },
    async get(id) {
      await wait();
      try {
        return ownQuote(id);
      } catch {
        return undefined;
      }
    },
    async create(input) {
      await wait();
      const s = me();
      const svc = serviceBySlug(input.serviceSlug);
      if (!svc || !input.needs.trim()) throw new Error("invalid");
      const estimate = Math.round((svc.from * SIZE_FACTOR[input.size]) / 100) * 100;
      const q: Quote = {
        id: nextId("Q"), owner: s.email, ownerName: s.orgName || s.name, serviceSlug: svc.slug,
        status: input.submit ? "pending" : "draft", estimate, needs: input.needs.trim(), created: iso(0), paid: false,
        revisions: [{ no: 1, by: "customer", date: iso(0), scope: input.needs.trim(), price: estimate, note: "Initial request with preliminary estimate" }],
        messages: [],
      };
      getDb().quotes.unshift(q);
      if (input.submit) {
        if (s.accountState === "new") setAccountState(s.email, "pending");
        notify(s.email, "quote", { ar: "وصلنا طلبك", en: "We got your request" }, { ar: "نراجع النطاق ونرسل لك عرضًا مفصلًا", en: "We'll review the scope and send you a detailed quotation" }, "/account/quotes/" + q.id + "/");
        notify("admin@demo.test", "quote", { ar: "طلب خدمة جديد", en: "New service request" }, { ar: `${q.ownerName}: ${svc.title.ar}`, en: `${q.ownerName}: ${svc.title.en}` }, "/admin/requests/");
      }
      commit();
      return q;
    },
    async submitDraft(id) {
      await wait();
      const q = ownQuote(id);
      if (q.status !== "draft") throw new Error("invalid");
      q.status = "pending";
      const s = me();
      if (s.accountState === "new") setAccountState(s.email, "pending");
      notify(s.email, "quote", { ar: "وصلنا طلبك", en: "We got your request" }, { ar: "قيد المراجعة", en: "Under review" });
      commit();
      return q;
    },
    async respond(id, input) {
      await wait();
      assertCan("respond_quotes");
      const q = ownQuote(id);
      const s = me();
      const open = q.status === "pending" || q.status === "negotiating";
      if (input.action !== "message" && !open) throw new Error("invalid");
      if (input.text?.trim()) q.messages.push({ id: nextId("QM"), by: "customer", date: iso(0), text: input.text.trim() });
      if (input.action === "accept") {
        if (latest(q).by !== "platform") throw new Error("invalid");
        q.status = "approved";
      } else if (input.action === "counter") {
        if (!input.price || input.price <= 0) throw new Error("invalid");
        q.revisions.push({ no: q.revisions.length + 1, by: "customer", date: iso(0), scope: input.scope?.trim() || latest(q).scope, price: input.price, note: "Counter proposal" });
        q.status = "negotiating";
      } else if (input.action === "reject") {
        q.status = "rejected";
      }
      notify("admin@demo.test", "quote", { ar: "رد من العميل على عرض السعر", en: "Customer responded to a quotation" }, { ar: `${q.id}`, en: `${q.id}` }, "/admin/requests/");
      void s;
      commit();
      return q;
    },
  },

  orders: {
    async list() {
      await wait();
      const s = me();
      return getDb().orders.filter((o) => o.owner === s.email);
    },
    async checkout(input) {
      await wait(500); // simulated processing delay
      const s = me();
      const d = getDb();
      let title: { ar: string; en: string };
      let amount: number;
      if (input.kind === "subscription") {
        const bundle = BUNDLES.find((p) => p.id === input.itemId);
        const pk = bundle ?? PACKAGES.find((p) => p.id === input.itemId);
        if (!pk) throw new Error("not_found");
        // البكجات للمطورين، والباقات للشركات
        if (s.workspace !== (bundle ? "developer" : "company")) throw new Error("wrong_workspace");
        assertCan("manage_billing");
        title = { ar: `اشتراك ${pk.name.ar} الشهري`, en: `${pk.name.en} monthly subscription` };
        amount = getExtra().prices[pk.id] ?? pk.monthly;
      } else if (input.kind === "one_time") {
        const svc = serviceBySlug(input.itemId);
        if (!svc || svc.model !== "one_time") throw new Error("not_found");
        title = svc.title;
        amount = svc.from;
      } else {
        const q = ownQuote(input.itemId);
        if (q.status !== "approved") throw new Error("not_approved");
        if (q.paid) throw new Error("invalid");
        const svc = serviceBySlug(q.serviceSlug);
        title = svc ? svc.title : { ar: "خدمة مخصصة", en: "Custom service" };
        amount = latest(q).price;
        q.paid = true;
      }
      const order = { id: nextId("O"), owner: s.email, kind: input.kind, itemId: input.itemId, title, amount, status: "active" as const, date: iso(0), simulated: true as const };
      d.orders.unshift(order);
      setAccountState(s.email, "active");
      notify(s.email, "quote", { ar: "تم الشراء التجريبي", en: "Simulated purchase done" }, { ar: "صارت الخدمة مفعّلة. لم نخصم أي مبلغ فعلي.", en: "Your access is active. No real charge was made." }, "/app/");
      commit();
      return order;
    },
  },

  admin: {
    async members() {
      await wait();
      adminOnly();
      return getDb().members;
    },
    async addMember(org, email) {
      await wait();
      adminOnly();
      const d = getDb();
      const key = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(key)) throw new Error("invalid");
      if (d.members.some((m) => m.org === org && m.email === key)) throw new Error("exists");
      d.members.push({ id: nextId("M"), org, name: key.split("@")[0], email: key, role: "member", status: "invited" });
      commit();
    },
    async setMemberRole(id, role) {
      await wait();
      adminOnly();
      const d = getDb();
      const m = d.members.find((x) => x.id === id);
      if (!m) throw new Error("not_found");
      // لازم يبقى لكل شركة مدير واحد على الأقل
      if (role === "member" && m.role === "admin" && !d.members.some((x) => x.org === m.org && x.id !== id && x.role === "admin")) throw new Error("last_admin");
      m.role = role;
      commit();
    },
    async removeMember(id) {
      await wait();
      adminOnly();
      const d = getDb();
      const m = d.members.find((x) => x.id === id);
      if (!m) throw new Error("not_found");
      if (m.role === "admin" && !d.members.some((x) => x.org === m.org && x.id !== id && x.role === "admin")) throw new Error("last_admin");
      d.members = d.members.filter((x) => x.id !== id);
      commit();
    },
    async accounts() {
      await wait();
      adminOnly();
      return getDb().accounts;
    },
    async quotes() {
      await wait();
      adminOnly();
      return getDb().quotes;
    },
    async quoteAction(id, input) {
      await wait();
      adminOnly();
      const q = quoteFind(id);
      if (input.action === "revise") {
        if (!input.price || input.price <= 0) throw new Error("invalid");
        q.revisions.push({ no: q.revisions.length + 1, by: "platform", date: iso(0), scope: input.scope?.trim() || latest(q).scope, price: input.price, note: input.note?.trim() || "Revised quotation" });
        q.status = "negotiating";
        if (input.note?.trim()) q.messages.push({ id: nextId("QM"), by: "platform", date: iso(0), text: input.note.trim() });
      } else if (input.action === "approve") {
        q.status = "approved";
      } else if (input.action === "reject") {
        q.status = "rejected";
      } else {
        q.status = "expired";
      }
      log("quote." + input.action, q.id);
      notify(q.owner, "quote", { ar: "تحديث عرض السعر", en: "Quotation update" }, { ar: `${q.id}: ${input.action}`, en: `${q.id}: ${input.action}` }, "/account/quotes/" + q.id + "/");
      commit();
      return q;
    },
    async orders() {
      await wait();
      adminOnly();
      return getDb().orders;
    },
    async audit() {
      await wait();
      adminOnly();
      return getDb().audit;
    },
    async analytics() {
      await wait();
      adminOnly();
      return ANALYTICS;
    },
    async setAccountState(id, state) {
      await wait();
      adminOnly();
      const a = getDb().accounts.find((x) => x.id === id);
      if (!a) throw new Error("not_found");
      a.state = state;
      log("account." + state, a.id);
      commit();
    },
  },

  demo: {
    async reset() {
      resetExtra();
      resetDb();
    },
  },
};

function adminOnly() {
  if (me().workspace !== "admin") throw new Error("forbidden");
}

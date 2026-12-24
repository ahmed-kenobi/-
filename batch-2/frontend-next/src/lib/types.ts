/** Core entities. Bilingual text uses L = { ar, en }. */
export type L = { ar: string; en: string };

export type Lang = "ar" | "en";
export type Severity = "critical" | "high" | "medium" | "low";
export type FindingStatus = "open" | "in_progress" | "resolved" | "verified";
export type Verification = "not_requested" | "pending" | "passed" | "failed";
export type TaskStatus = "todo" | "doing" | "done";
export type AccountState = "new" | "pending" | "active";
export type Workspace = "company" | "developer" | "admin";
export type OrgRole = "admin" | "member";

export interface Session {
  email: string;
  name: string;
  workspace: Workspace;
  orgRole: OrgRole;
  accountState: AccountState;
  mfaPassed: boolean;
  onboarded: boolean;
  orgName?: string;
  /** Data partition: seeded demo orgs use "demo-co" / "demo-dev"; registered accounts use their email. */
  orgKey: string;
  /** Set when the account was created in this browser (not a seeded demo account). */
  registered?: boolean;
}

export interface Project {
  id: string;
  org: string;
  name: L;
  description: L;
  owner: string;
  status: "active" | "paused" | "completed";
  updated: string;
}

export interface Asset {
  id: string;
  projectId: string;
  name: string;
  type: "web" | "api" | "mobile" | "cloud" | "repo";
  environment: "production" | "staging";
  owner: string;
  criticality: Severity;
}

export interface Finding {
  id: string;
  projectId: string;
  assetId: string;
  title: L;
  detail: L;
  severity: Severity;
  status: FindingStatus;
  verification: Verification;
  due: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: L;
  assignee: string;
  due: string;
  status: TaskStatus;
  findingId?: string;
}

export interface Evidence {
  id: string;
  projectId: string;
  findingId?: string;
  name: string;
  kind: "screenshot" | "log" | "config" | "note";
  uploadedBy: string;
  date: string;
}

export interface Report {
  id: string;
  projectId: string;
  title: L;
  kind: "summary" | "verification" | "executive";
  date: string;
  status: "draft" | "final";
}

export interface Member {
  id: string;
  org: string;
  name: string;
  email: string;
  role: OrgRole;
  status: "active" | "invited";
}

export type PermissionKey =
  | "manage_projects"
  | "invite_members"
  | "export_reports"
  | "respond_quotes"
  | "manage_billing"
  | "delete_evidence";

export interface PermissionRule {
  mode: "admin" | "selected" | "all";
  selected: string[]; // member ids
}

export interface Notification {
  id: string;
  kind: "task" | "deadline" | "verification" | "project" | "quote";
  title: L;
  body: L;
  date: string;
  read: boolean;
  forEmail: string;
  href?: string;
}

export type QuoteStatus = "draft" | "pending" | "negotiating" | "approved" | "rejected" | "expired";

export interface QuoteRevision {
  no: number;
  by: "customer" | "platform";
  date: string;
  scope: string;
  price: number;
  note: string;
}
export interface QuoteMessage {
  id: string;
  by: "customer" | "platform";
  date: string;
  text: string;
}
export interface Quote {
  id: string;
  owner: string;
  ownerName: string;
  serviceSlug: string;
  status: QuoteStatus;
  estimate: number; // preliminary estimate shown at submission
  needs: string;
  revisions: QuoteRevision[];
  messages: QuoteMessage[];
  created: string;
  paid: boolean;
}

export type OrderKind = "subscription" | "one_time" | "custom";
export interface Order {
  id: string;
  owner: string;
  kind: OrderKind;
  itemId: string; // package id, service slug, or quote id
  title: L;
  amount: number;
  status: "active" | "completed" | "cancelled";
  date: string;
  simulated: true;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  date: string;
}

export interface Account {
  id: string;
  name: string;
  email: string;
  kind: "company" | "developer";
  org?: string;
  state: AccountState;
  created: string;
}

export interface ServiceDef {
  slug: string;
  group: "assessment" | "review" | "advisory" | "verification" | "workshop";
  model: "one_time" | "custom";
  title: L;
  summary: L;
  purpose: L;
  scope: L[];
  suitable: L;
  next: L;
  /** Preliminary starting estimate, SAR. Demo value, not a binding price. */
  from: number;
}

export interface PackageDef {
  id: string;
  name: L;
  tagline: L;
  monthly: number;
  features: L[];
  highlight?: boolean;
}

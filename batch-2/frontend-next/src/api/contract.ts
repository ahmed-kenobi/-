/**
 * The API contract used by the UI. The UI only talks to this interface (through `api` in client.ts).
 * Today it is implemented by `mock.ts` (local demo data). To connect the real backend, implement
 * the same interface with fetch calls and switch the mode in client.ts.
 */
import type {
  Account, Asset, AuditEntry, Evidence, Finding, FindingStatus, Member, Notification, Order,
  PermissionKey, PermissionRule, Project, Quote, QuoteStatus, Report, Session, Task, TaskStatus, Workspace,
} from "../lib/types";

export interface LoginResult {
  mfaRequired: boolean;
}
export interface OnboardingInput {
  workspace: "company" | "developer";
  orgName?: string;
  teamSize?: string;
  stack?: string;
  focus?: string;
}
export interface QuoteCreateInput {
  serviceSlug: string;
  needs: string;
  size: "small" | "medium" | "large";
  submit: boolean;
}
export interface AdminQuoteAction {
  action: "revise" | "approve" | "reject" | "expire";
  price?: number;
  scope?: string;
  note?: string;
}
export interface CustomerQuoteAction {
  action: "accept" | "counter" | "reject" | "message";
  price?: number;
  scope?: string;
  text?: string;
}
export interface CheckoutInput {
  kind: "subscription" | "one_time" | "custom";
  itemId: string;
}

export interface Api {
  auth: {
    session(): Promise<Session | null>;
    login(email: string, password: string): Promise<LoginResult>;
    register(name: string, email: string, password: string): Promise<LoginResult>;
    verifyMfa(code: string): Promise<Session>;
    completeOnboarding(input: OnboardingInput): Promise<Session>;
    updateProfile(name: string): Promise<Session>;
    logout(): Promise<void>;
  };
  estimate(serviceSlug: string, size: "small" | "medium" | "large"): Promise<number>;
  projects: {
    list(): Promise<Project[]>;
    get(id: string): Promise<Project | undefined>;
    create(name: string, description: string): Promise<Project>;
  };
  assets: { list(): Promise<Asset[]>; create(projectId: string, name: string, type: Asset["type"]): Promise<Asset> };
  findings: {
    list(): Promise<Finding[]>;
    setStatus(id: string, status: FindingStatus): Promise<void>;
    requestVerification(id: string): Promise<void>;
    create(projectId: string, title: string, severity: Finding["severity"]): Promise<Finding>;
  };
  tasks: { list(): Promise<Task[]>; setStatus(id: string, status: TaskStatus): Promise<void>; create(projectId: string, title: string, due: string): Promise<Task> };
  evidence: { list(): Promise<Evidence[]>; add(projectId: string, name: string, kind: Evidence["kind"], findingId?: string): Promise<Evidence>; remove(id: string): Promise<void> };
  reports: { list(): Promise<Report[]>; generate(projectId: string, kind: Report["kind"]): Promise<Report> };
  members: { list(): Promise<Member[]>; invite(email: string): Promise<Member>; setRole(id: string, role: Member["role"]): Promise<void>; remove(id: string): Promise<void> };
  permissions: { get(): Promise<Record<PermissionKey, PermissionRule>>; set(key: PermissionKey, rule: PermissionRule): Promise<void> };
  notifications: { list(): Promise<Notification[]>; markRead(id: string): Promise<void>; markAllRead(): Promise<void> };
  quotes: {
    list(): Promise<Quote[]>;
    get(id: string): Promise<Quote | undefined>;
    create(input: QuoteCreateInput): Promise<Quote>;
    submitDraft(id: string): Promise<Quote>;
    respond(id: string, input: CustomerQuoteAction): Promise<Quote>;
  };
  orders: { list(): Promise<Order[]>; checkout(input: CheckoutInput): Promise<Order> };
  admin: {
    accounts(): Promise<Account[]>;
    members(): Promise<Member[]>;
    addMember(org: string, email: string): Promise<void>;
    setMemberRole(id: string, role: "admin" | "member"): Promise<void>;
    removeMember(id: string): Promise<void>;
    quotes(): Promise<Quote[]>;
    quoteAction(id: string, input: AdminQuoteAction): Promise<Quote>;
    orders(): Promise<Order[]>;
    audit(): Promise<AuditEntry[]>;
    analytics(): Promise<{
      signups: number[]; revenue: number[]; months: { ar: string; en: string }[];
      serviceMix: { slug: string; value: number }[];
    }>;
    setAccountState(id: string, state: Account["state"]): Promise<void>;
  };
  demo: { reset(): Promise<void> };
}

export type { Workspace, QuoteStatus };

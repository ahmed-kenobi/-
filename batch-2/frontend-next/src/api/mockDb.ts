/** Local demo database (browser localStorage). Replaced by the real backend later. */
import {
  ACCOUNTS, ASSETS, AUDIT, EVIDENCE, FINDINGS, MEMBERS, NOTIFICATIONS, ORDERS, PROJECTS,
  QUOTES, REPORTS, TASKS, defaultPermissions,
} from "../lib/data/seed";
import type {
  Account, Asset, AuditEntry, Evidence, Finding, Member, Notification, Order, PermissionKey,
  PermissionRule, Project, Quote, Report, Session, Task,
} from "../lib/types";

export interface Db {
  session: Session | null;
  accounts: Account[];
  projects: Project[];
  assets: Asset[];
  findings: Finding[];
  tasks: Task[];
  evidence: Evidence[];
  reports: Report[];
  members: Member[];
  permissions: Record<string, Record<PermissionKey, PermissionRule>>;
  notifications: Notification[];
  quotes: Quote[];
  orders: Order[];
  audit: AuditEntry[];
  counter: number;
}

const KEY = "securey_demo_db_v1";

function fresh(): Db {
  return structuredClone({
    session: null,
    accounts: ACCOUNTS,
    projects: PROJECTS,
    assets: ASSETS,
    findings: FINDINGS,
    tasks: TASKS,
    evidence: EVIDENCE,
    reports: REPORTS,
    members: MEMBERS,
    permissions: { "demo-co": defaultPermissions() },
    notifications: NOTIFICATIONS,
    quotes: QUOTES,
    orders: ORDERS,
    audit: AUDIT,
    counter: 5000,
  });
}

let db: Db | null = null;
let version = 0;
const listeners = new Set<() => void>();

export function getDb(): Db {
  if (!db) {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
      db = raw ? (JSON.parse(raw) as Db) : fresh();
    } catch {
      db = fresh();
    }
  }
  return db;
}

export function commit(): void {
  version += 1;
  try {
    localStorage.setItem(KEY, JSON.stringify(getDb()));
  } catch {}
  listeners.forEach((l) => l());
}

export function resetDb(): void {
  db = fresh();
  commit();
}

export function nextId(prefix: string): string {
  const d = getDb();
  d.counter += 1;
  return `${prefix}-${d.counter}`;
}

export function subscribe(l: () => void): () => void {
  listeners.add(l);
  // another tab changed the demo data
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      db = null;
      version += 1;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function getVersion(): number {
  return version;
}

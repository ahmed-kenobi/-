/**
 * بيانات الميزات الجديدة (نسخة تجريبية في المتصفح فقط): محتوى الصفحة، التذاكر،
 * الاجتماعات، الملاحظات، الدردشة، الملف الشخصي، وترتيب لوحة التحكم.
 * عند ربط الباك اند الحقيقي تُستبدل هذه الملفة بطلبات للخادم، والصلاحيات تُفحص هناك.
 */
"use client";

import { useSyncExternalStore } from "react";

export interface Review { id: string; name: string; text: string; stars: 4 | 5; visible: boolean }
export interface Ticket { id: string; from: string; subject: string; body: string; date: string; status: "open" | "closed"; reply?: string }
export interface OwnerTicket extends Ticket { org: string }
export interface Meeting { id: string; org: string; title: string; when: string; note: string; done: boolean }
export type NoteKind = "personal" | "manager" | "tech";
export interface Note { id: string; org: string; kind: NoteKind; author: string; email: string; text: string; date: string }
export interface Msg { id: string; org: string; room: string; from: string; name: string; text: string; date: string }
export interface Profile { avatar?: string; bio?: string; hidden?: string[]; order?: string[] }

export interface Extra {
  about: { ar: string; en: string };
  reviews: Review[];
  prices: Record<string, number>;
  support: Ticket[];
  owner: OwnerTicket[];
  meetings: Meeting[];
  notes: Note[];
  messages: Msg[];
  profiles: Record<string, Profile>;
  teams: Record<string, "cyber" | "tech">;
  doneAt: Record<string, string>;
}

const day = (d: number) => new Date(Date.now() + d * 864e5).toISOString();

function fresh(): Extra {
  return {
    about: {
      ar: "نحن فريق يعمل على الأمن السيبراني للمواقع والمنشآت الصغيرة، ما يميزنا عن غيرنا هو أننا نستخدم أدوات ذكاء اصطناعي تساعدنا في تحليل الثغرات وشرحها، ثم نراجعها بأنفسنا.",
      en: "We are a team working on cybersecurity for websites and small businesses. What sets us apart is that we use AI tools to help us analyse and explain vulnerabilities, then we review them ourselves.",
    },
    reviews: [],
    prices: {},
    support: [],
    owner: [],
    meetings: [
      { id: "MT-1", org: "demo-co", title: "مراجعة خطة المعالجة / Remediation review", when: day(3), note: "", done: false },
      { id: "MT-2", org: "demo-co", title: "اجتماع البداية / Kick-off", when: day(-12), note: "اتفقنا على نطاق المراجعة. / Review scope agreed.", done: true },
    ],
    notes: [],
    messages: [],
    profiles: {},
    teams: { "member@demo.test": "tech", "nada@demo.test": "cyber", "tariq@demo.test": "tech" },
    doneAt: { "T-8": day(-2) },
  };
}

const KEY = "securey_extra_v1";
let cache: Extra | null = null;
const server = fresh();
const listeners = new Set<() => void>();

export function getExtra(): Extra {
  if (!cache) {
    try {
      const raw = localStorage.getItem(KEY);
      cache = raw ? { ...fresh(), ...(JSON.parse(raw) as Extra) } : fresh();
    } catch {
      cache = fresh();
    }
  }
  return cache;
}

/** يعدّل البيانات ويحفظها. يرجع false لو امتلأت مساحة المتصفح. */
export function update(fn: (e: Extra) => void): boolean {
  const next = structuredClone(getExtra());
  fn(next);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  cache = next;
  listeners.forEach((l) => l());
  return true;
}

export function resetExtra(): void {
  try { localStorage.removeItem(KEY); } catch {}
  cache = null;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) { cache = null; l(); }
  };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}

export function useExtra(): Extra {
  return useSyncExternalStore(subscribe, getExtra, () => server);
}

export const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

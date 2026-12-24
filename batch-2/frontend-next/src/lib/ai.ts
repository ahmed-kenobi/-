/**
 * الاتصال بخدمة الذكاء الاصطناعي في الخادم الحقيقي (FastAPI) عبر /api/*.
 * المفتاح يبقى في الخادم فقط. إذا الخادم غير شغال يختفي الشات ولا يتأثر باقي الموقع.
 */
import type { Lang } from "./types";

export interface ChatMsg {
  role: "user" | "assistant";
  text: string;
}

export async function aiEnabled(): Promise<boolean> {
  try {
    const r = await fetch("/api/ai/status", { cache: "no-store" });
    if (!r.ok) return false;
    const d = (await r.json()) as { enabled?: boolean };
    return d.enabled === true;
  } catch {
    return false;
  }
}

export async function aiChat(messages: ChatMsg[], lang: Lang): Promise<string> {
  let r: Response;
  try {
    r = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, lang }),
    });
  } catch {
    throw new Error("e_net");
  }
  const d = (await r.json().catch(() => ({}))) as { reply?: string; detail?: string };
  if (!r.ok) throw new Error(typeof d.detail === "string" ? d.detail : "e_generic");
  return d.reply ?? "";
}

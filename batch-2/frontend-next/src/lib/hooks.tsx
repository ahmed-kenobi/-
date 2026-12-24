"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { api } from "../api/client";
import { getVersion, subscribe } from "../api/mockDb";
import type { Session } from "./types";

/** Bumps whenever the demo data changes, so queries re-run after a mutation. */
export function useDataVersion(): number {
  return useSyncExternalStore(subscribe, getVersion, () => 0);
}

export interface Query<T> {
  data: T | undefined;
  loading: boolean;
  error: string | null;
}

export function useApi<T>(fn: () => Promise<T>, deps: unknown[] = []): Query<T> {
  const version = useDataVersion();
  const [state, setState] = useState<Query<T>>({ data: undefined, loading: true, error: null });
  useEffect(() => {
    let alive = true;
    fn()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((e: Error) => alive && setState({ data: undefined, loading: false, error: e.message }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...deps]);
  return state;
}

export function useSession(): { session: Session | null; loading: boolean } {
  const q = useApi(() => api.auth.session());
  return { session: q.data ?? null, loading: q.loading };
}

/** Human readable message for an API error code. */
export function errorText(code: string | null | undefined, tx: (ar: string, en: string) => string): string {
  switch (code) {
    case "forbidden": return tx("ما عندك صلاحية لهذا الإجراء. اطلبها من مدير المنظمة.", "You don't have permission for this. Ask your organisation admin.");
    case "invalid": return tx("في بيانات غير صحيحة. راجعها وحاول مرة ثانية.", "Some details aren't right. Check them and try again.");
    case "exists": return tx("هذا العنصر موجود من قبل.", "This item already exists.");
    case "no_account": return tx("لا يوجد حساب بهذا البريد. أنشئ حسابًا أو استخدم أحد الحسابات التجريبية.", "No account with this email. Register, or use one of the demo accounts.");
    case "bad_code": return tx("الرمز غير صحيح. أعد إدخاله.", "That code isn't right. Enter it again.");
    case "last_admin": return tx("لازم يبقى للشركة مدير واحد على الأقل.", "A company needs at least one owner.");
    case "wrong_workspace": return tx("البكجات لحسابات المطورين، والباقات لحسابات الشركات.", "Bundles are for developer accounts and packages are for company accounts.");
    case "not_approved": return tx("لا يمكن الدفع قبل الموافقة على عرض السعر.", "Payment is not possible before the quotation is approved.");
    case "not_found": return tx("ما لقينا هذا العنصر.", "We couldn't find this item.");
    case "unauthenticated": return tx("انتهت الجلسة. سجّل الدخول من جديد.", "Your session ended. Please sign in again.");
    default: return code ? tx("صار خطأ غير متوقع. حاول مرة ثانية.", "Something went wrong. Try again.") : "";
  }
}

export function useReveal<T extends HTMLElement>() {
  const [el, setEl] = useState<T | null>(null);
  useEffect(() => {
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.disconnect())),
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [el]);
  return setEl;
}

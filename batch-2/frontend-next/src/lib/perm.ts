import type { Member, PermissionKey, PermissionRule, Session } from "./types";

/** Simple permission model: the Organization Admin chooses, per sensitive action, whether
 *  only admins, selected members, or all members may perform it. */
export function canDo(
  key: PermissionKey,
  session: Session | null,
  rules: Record<PermissionKey, PermissionRule> | undefined,
  members: Member[] | undefined,
): boolean {
  if (!session) return false;
  if (session.orgRole === "admin") return true;
  const rule = rules?.[key];
  if (!rule) return false;
  if (rule.mode === "all") return true;
  if (rule.mode === "admin") return false;
  const me = members?.find((m) => m.email === session.email);
  return !!me && rule.selected.includes(me.id);
}

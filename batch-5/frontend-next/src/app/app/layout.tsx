"use client";

import { Suspense } from "react";
import { WorkspaceShell } from "../../components/WorkspaceShell";
import { Loading } from "../../components/ui";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell kind="company"><Suspense fallback={<Loading />}>{children}</Suspense></WorkspaceShell>;
}

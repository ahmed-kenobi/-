"use client";

import { LangProvider } from "../lib/lang";
import { AiAssistant } from "./AiAssistant";
import { ToastProvider } from "./ui";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider>
      <ToastProvider>
        {children}
        <AiAssistant />
      </ToastProvider>
    </LangProvider>
  );
}

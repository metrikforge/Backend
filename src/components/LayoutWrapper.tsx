"use client";

import MouseTracker from "@/components/MouseTracker";
import { PowerProvider } from "@/context/PowerContext";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <PowerProvider>
      <MouseTracker />
      
      <main>
        {children}
      </main>

    </PowerProvider>
  );
}

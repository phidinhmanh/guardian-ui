"use client";

import { useEffect, useRef, useCallback } from "react";
import { Sidebar } from "@/components/Sidebar";
import { MainStage } from "@/components/MainStage";
import { InsightPanel } from "@/components/InsightPanel";
import { GuardianProvider, useGuardian, useGuardianDispatch } from "@/stores/GuardianStore";
import { PortalRoot } from "@/components/PortalRoot";

function DashboardShell() {
  const { presentationMode } = useGuardian();
  const dispatch = useGuardianDispatch();
  const nexusRef = useRef<HTMLInputElement>(null);

  /* ⌘K / Ctrl+K → focus nexus, Esc → close dropdowns */
  const handleGlobalKeys = useCallback(
    (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        nexusRef.current?.focus();
      }
      if (e.key === "Escape") {
        dispatch({ type: "CLOSE_ALL_DROPDOWNS" });
        dispatch({ type: "SET_SELECTED_NODE", payload: null });
      }
    },
    [dispatch],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleGlobalKeys);
    return () => window.removeEventListener("keydown", handleGlobalKeys);
  }, [handleGlobalKeys]);

  /* Close dropdowns on outside click */
  useEffect(() => {
    const onClick = () => dispatch({ type: "CLOSE_ALL_DROPDOWNS" });
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [dispatch]);

  return (
    <div className="h-screen w-full bg-[#0a0a0a] text-white overflow-hidden flex">
      {!presentationMode && <Sidebar />}
      <MainStage nexusRef={nexusRef} />
      <InsightPanel />
      <PortalRoot />
    </div>
  );
}

export default function CommandCenter() {
  return (
    <GuardianProvider>
      <DashboardShell />
    </GuardianProvider>
  );
}

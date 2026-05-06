"use client";
import { type RefObject } from "react";
import { NexusInput } from "@/components/NexusInput";
import { MindMap } from "@/components/MindMap";
import { DataSourcesBar } from "@/components/DataSourcesBar";
import { ConsoleOverlay } from "@/components/ConsoleOverlay";
import { useGuardian, useGuardianDispatch } from "@/stores/GuardianStore";

export function MainStage({ nexusRef }: { nexusRef: RefObject<HTMLInputElement | null> }) {
  const { viewMode } = useGuardian();
  const dispatch = useGuardianDispatch();

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 relative">
      <div className="flex-1 flex flex-col p-5 overflow-hidden">

        {/* Nexus Input */}
        <NexusInput nexusRef={nexusRef} />

        {/* Live Process Theater */}
        <div className="flex-1 rounded-xl border border-white/[0.06] bg-[#0c0c0c] relative flex flex-col overflow-hidden min-h-0">
          {/* Dot grid background */}
          <div className="absolute inset-0 dot-grid opacity-60 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,255,136,0.04)_0%,transparent_70%)] pointer-events-none" />

          {/* Header */}
          <div className="p-3 flex justify-between items-center shrink-0 z-10">
            <div className="flex items-center gap-2">
              <div className="size-1.5 rounded-full bg-[#00ff88] blink-dot" />
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">Live Process Theater</span>
            </div>
            <div className="flex gap-1 p-1 bg-white/[0.03] rounded-lg">
              <button
                className={`h-7 px-4 text-[9px] font-bold rounded-md transition-all duration-200 ${
                  viewMode === "mindmap"
                    ? "bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/30"
                    : "text-white/40 hover:text-white/60"
                }`}
                onClick={() => dispatch({ type: "SET_VIEW_MODE", payload: "mindmap" })}
              >
                MIND MAP VIEW
              </button>
              <button
                className={`h-7 px-4 text-[9px] font-bold rounded-md transition-all duration-200 ${
                  viewMode === "agentstatus"
                    ? "bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/30"
                    : "text-white/40 hover:text-white/60"
                }`}
                onClick={() => dispatch({ type: "SET_VIEW_MODE", payload: "agentstatus" })}
              >
                AGENT STATUS
              </button>
            </div>
          </div>

          {/* Mind Map / Agent Status Area */}
          <MindMap />

          {/* Data Sources Bar */}
          <DataSourcesBar />
        </div>

        {/* Console Overlay */}
        <ConsoleOverlay />
      </div>
    </div>
  );
}

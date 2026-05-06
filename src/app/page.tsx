"use client";

import { Sidebar } from "@/components/Sidebar";
import { MainStage } from "@/components/MainStage";
import { InsightPanel } from "@/components/InsightPanel";

export default function CommandCenter() {
  return (
    <div className="h-screen w-full bg-[#0a0a0a] text-white overflow-hidden flex">
      <Sidebar />
      <MainStage />
      <InsightPanel />
    </div>
  );
}

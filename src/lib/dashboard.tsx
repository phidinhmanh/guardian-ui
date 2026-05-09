import React from "react";

interface DashboardSectionProps {
  title: string;
  color?: string;
}

export function DashboardSection({ title, color = "#00ff88" }: DashboardSectionProps) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="size-1.5 rounded-full blink-dot" style={{ backgroundColor: color }} />
      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/50">{title}</span>
    </div>
  );
}

export function DashboardSubTitle({ title }: { title: string }) {
  return <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/30 mb-3 block">{title}</span>;
}

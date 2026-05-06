"use client";
import { useState } from "react";
import { useGuardian, useGuardianDispatch } from "@/stores/GuardianStore";

const SOURCES = [
  { id: "bao-dang", emoji: "🇻🇳", label: "Báo Đảng & CP", scanned: 245, lastUpdate: "2 phút trước", status: "connected" as const },
  { id: "cong-ttdt", emoji: "🏛️", label: "Cổng TTĐT Chính phủ", scanned: 128, lastUpdate: "5 phút trước", status: "connected" as const },
  { id: "csdl", emoji: "🗄️", label: "CSDL Nhà nước", scanned: 89, lastUpdate: "1 phút trước", status: "connected" as const },
  { id: "mxh", emoji: "🔵", label: "Mạng xã hội", scanned: 1247, lastUpdate: "30 giây trước", status: "connected" as const },
  { id: "nguon-mo", emoji: "🌐", label: "Nguồn mở", scanned: 534, lastUpdate: "3 phút trước", status: "connected" as const },
];

export function DataSourcesBar() {
  const { selectedSource } = useGuardian();
  const dispatch = useGuardianDispatch();
  const [hoveredChip, setHoveredChip] = useState<string | null>(null);

  return (
    <div className="shrink-0 px-4 py-2.5 flex items-center justify-center gap-4 border-t border-white/[0.04] z-10 bg-[#0a0a0a]/80 backdrop-blur">
      <span className="text-[9px] font-bold text-[#00ff88]/50 uppercase tracking-[0.15em]">Data Sources</span>
      {SOURCES.map((s) => {
        const isSelected = selectedSource === s.id;
        const isHovered = hoveredChip === s.id;
        return (
          <div
            key={s.id}
            className={`relative flex items-center gap-1.5 rounded-full px-2.5 py-1 cursor-pointer transition-all duration-200 ${
              isSelected
                ? "bg-[#00ff88]/10 border border-[#00ff88]/40"
                : isHovered
                ? "bg-white/[0.05] border border-white/30"
                : "bg-white/[0.03] border border-white/[0.06]"
            }`}
            onMouseEnter={() => setHoveredChip(s.id)}
            onMouseLeave={() => setHoveredChip(null)}
            onClick={() => dispatch({ type: "SET_SELECTED_SOURCE", payload: isSelected ? null : s.id })}
          >
            <span className={`text-[11px] transition-transform duration-200 ${isHovered ? "scale-110" : ""}`}>{s.emoji}</span>
            <span className={`text-[9px] transition-colors ${isSelected ? "text-[#00ff88]" : "text-white/50"}`}>{s.label}</span>
            {isSelected && <span className="text-[7px] text-[#00ff88] font-bold ml-1">{s.scanned}</span>}

            {/* Tooltip */}
            {isHovered && (
              <div className="guardian-tooltip" style={{ bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)" }}>
                <p className="text-white/70">Đã quét: <span className="text-white font-mono">{s.scanned}</span> bài</p>
                <p className="text-white/50">Cập nhật: {s.lastUpdate}</p>
                <p className="text-white/50">Trạng thái: <span className="text-[#00ff88]">● Đang kết nối</span></p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

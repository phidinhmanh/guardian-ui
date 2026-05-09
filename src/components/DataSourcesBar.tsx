"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { useGuardian, useGuardianDispatch } from "@/stores/GuardianStore";
import { TooltipPortal } from "./TooltipPortal";

const SOURCES = [
  { id: "bao-dang", image: "source-national-emblem.png", label: "Báo Đảng & CP", scanned: 245, lastUpdate: "2 phút trước", status: "connected" as const },
  { id: "cong-ttdt", image: "source-gov-building.png", label: "Cổng TTĐT Chính phủ", scanned: 128, lastUpdate: "5 phút trước", status: "connected" as const },
  { id: "csdl", image: "source-national-database.png", label: "CSDL Nhà nước", scanned: 89, lastUpdate: "1 phút trước", status: "connected" as const },
  { id: "mxh", image: "source-facebook.png", label: "Mạng xã hội", scanned: 1247, lastUpdate: "30 giây trước", status: "connected" as const },
  { id: "nguon-mo", image: "source-open-web.png", label: "Nguồn mở", scanned: 534, lastUpdate: "3 phút trước", status: "connected" as const },
];

export function DataSourcesBar() {
  const { selectedSource } = useGuardian();
  const dispatch = useGuardianDispatch();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  return (
    <>
      <div className="shrink-0 px-4 py-2.5 flex items-center justify-center gap-4 border-t border-white/[0.04] z-30 bg-[#0a0a0a]/80 backdrop-blur">
        <span className="text-[9px] font-bold text-[#00ff88]/50 uppercase tracking-[0.15em]">Data Sources</span>
        {SOURCES.map((s) => {
          const isSelected = selectedSource === s.id;
          const isHovered = hoveredId === s.id;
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
              onMouseEnter={(e) => {
                setHoveredId(s.id);
                setAnchorEl(e.currentTarget);
              }}
              onMouseLeave={() => {
                setHoveredId(null);
                setAnchorEl(null);
              }}
              onClick={() => dispatch({ type: "SET_SELECTED_SOURCE", payload: isSelected ? null : s.id })}
            >
              <img src={`/assets/icons/${s.image}`} alt={s.label} className={`size-4 object-contain transition-transform duration-200 ${isHovered ? "scale-110" : ""}`} />
              <span className={`text-[9px] transition-colors ${isSelected ? "text-[#00ff88]" : "text-white/50"}`}>{s.label}</span>
              {isSelected && <span className="text-[7px] text-[#00ff88] font-bold ml-1">{s.scanned}</span>}
            </div>
          );
        })}
      </div>

      {/* Portal tooltip for Sources */}
      {anchorEl && (
        <TooltipPortal
          visible
          anchorRef={{ current: anchorEl }}
          style={{ zIndex: 9999 }}
          content={
            <>
              <p className="text-white/70">Đã quét: <span className="text-white font-mono">{SOURCES.find(s=>s.id===hoveredId)?.scanned}</span> bài</p>
              <p className="text-white/50">Cập nhật: {SOURCES.find(s=>s.id===hoveredId)?.lastUpdate}</p>
              <p className="text-white/50">Trạng thái: <span className="text-[#00ff88]">● Đang kết nối</span></p>
            </>
          }
        />
      )}
    </>
  );
}

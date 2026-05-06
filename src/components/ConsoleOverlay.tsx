"use client";
import { useRef, useEffect, useCallback, useState } from "react";
import { useGuardian, useGuardianDispatch } from "@/stores/GuardianStore";

export function ConsoleOverlay() {
  const { logs, isConsoleMinimized, isConsoleClosed, autoScroll, isProcessing } = useGuardian();
  const dispatch = useGuardianDispatch();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [isScrolledUp, setIsScrolledUp] = useState(false);

  /* Auto-scroll to bottom when new logs arrive */
  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  /* Detect scroll position */
  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const atBottom = scrollHeight - scrollTop - clientHeight < 20;
    setIsScrolledUp(!atBottom);
    if (atBottom) {
      dispatch({ type: "SET_AUTO_SCROLL", payload: true });
    } else {
      dispatch({ type: "SET_AUTO_SCROLL", payload: false });
    }
  }, [dispatch]);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
      dispatch({ type: "SET_AUTO_SCROLL", payload: true });
    }
  }, [dispatch]);

  if (isConsoleClosed) return null;

  const levelColor = (level: string) => {
    switch (level) {
      case "SUCCESS": return "text-[#00ff88] font-bold";
      case "ERROR": return "text-red-400 font-bold";
      case "WARN": return "text-[#ff8c00]";
      default: return "text-[#5ba3ff]";
    }
  };

  const msgColor = (level: string, agent: string) => {
    if (level === "SUCCESS") return "text-[#00ff88]";
    if (level === "ERROR") return "text-red-400";
    if (agent === "Hard-Numeric") return "text-[#ff8c00]/70";
    return "text-white/50";
  };

  return (
    <div
      className={`mt-3 shrink-0 bg-[#080808] border border-white/[0.06] rounded-lg overflow-hidden transition-all duration-300 ${isConsoleMinimized ? "" : ""}`}
      style={isConsoleClosed ? { animation: "fadeScaleDown 0.3s ease-out forwards" } : undefined}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 py-2 border-b border-white/[0.04] cursor-pointer select-none"
        onDoubleClick={() => dispatch({ type: "TOGGLE_CONSOLE_MINIMIZE" })}
      >
        <div className="flex items-center gap-2">
          <div className="size-1.5 rounded-full bg-[#00ff88] blink-dot" />
          <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/50">Console Overlay</span>
          {isProcessing && <span className="text-[8px] text-[#ff8c00] ml-2 animate-pulse">● PROCESSING</span>}
        </div>
        <div className="flex items-center gap-2 text-white/30 text-xs">
          <button
            onClick={(e) => { e.stopPropagation(); dispatch({ type: "TOGGLE_CONSOLE_MINIMIZE" }); }}
            className="hover:text-white/60 transition-colors size-5 flex items-center justify-center"
            title={isConsoleMinimized ? "Restore" : "Minimize"}
          >
            {isConsoleMinimized ? "□" : "–"}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); dispatch({ type: "CLOSE_CONSOLE" }); }}
            className="hover:text-red-400 transition-colors size-5 flex items-center justify-center"
            title="Close"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Body */}
      <div
        className={`transition-all duration-300 ease-in-out overflow-hidden ${isConsoleMinimized ? "max-h-0 opacity-0" : "max-h-[160px] opacity-100"}`}
      >
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="px-3 py-2 font-mono text-[10px] leading-relaxed max-h-[140px] overflow-y-auto console-scroll relative"
        >
          {logs.map((l, i) => (
            <div
              key={i}
              className={`flex gap-3 py-0.5 transition-colors duration-150 rounded-sm px-1 -mx-1 ${hoveredRow === i ? "bg-white/[0.04]" : ""} ${l.level === "SUCCESS" && hoveredRow === i ? "border-l-2 border-l-[#00ff88] pl-2" : ""} ${l.level === "ERROR" && hoveredRow === i ? "border-l-2 border-l-red-400 pl-2" : ""}`}
              onMouseEnter={() => setHoveredRow(i)}
              onMouseLeave={() => setHoveredRow(null)}
            >
              <span className={`w-[100px] shrink-0 transition-colors ${hoveredRow === i ? "text-white/50" : "text-white/20"}`}>[{l.time}]</span>
              <span className={`w-[60px] shrink-0 ${levelColor(l.level)}`}>{l.level}</span>
              <span className={`w-[90px] shrink-0 text-white/60 ${hoveredRow === i ? "underline decoration-dotted cursor-pointer" : ""}`}>{l.agent}</span>
              <span className="text-white/30">→</span>
              <span className={msgColor(l.level, l.agent)}>{l.msg}</span>
            </div>
          ))}
          {/* Awaiting cursor */}
          <div className="flex gap-3 py-0.5 px-1 -mx-1">
            <span className="text-white/20 w-[100px] shrink-0">[{new Date().toTimeString().slice(0, 8)}]</span>
            <span className="text-[#5ba3ff] w-[60px] shrink-0">INFO</span>
            <span className="text-white/60 w-[90px] shrink-0">System</span>
            <span className="text-white/30">→</span>
            <span className="text-white/50">Awaiting input<span className="cursor-blink ml-0.5 text-[#00ff88]">▌</span></span>
          </div>
        </div>

        {/* ↓ LIVE badge */}
        {isScrolledUp && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-2 right-3 bg-[#00ff88]/15 border border-[#00ff88]/30 text-[#00ff88] text-[8px] font-bold px-2 py-0.5 rounded-full live-badge hover:bg-[#00ff88]/25 transition-colors z-10"
          >
            ↓ LIVE
          </button>
        )}
      </div>
    </div>
  );
}

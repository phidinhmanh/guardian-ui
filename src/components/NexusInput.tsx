"use client";
import { useRef, useCallback, useEffect, useState, type RefObject } from "react";
import { Search } from "lucide-react";
import { useGuardian, useGuardianDispatch, useAgentBackend } from "@/stores/GuardianStore";

export function NexusInput({ nexusRef }: { nexusRef: RefObject<HTMLInputElement | null> }) {
  const { query, isFocused, isProcessing, isSubmitFlash } = useGuardian();
  const dispatch = useGuardianDispatch();
  const analyzeReal = useAgentBackend();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);
  const [serverBusy, setServerBusy] = useState(false);

  // Poll server status periodically to check is_busy
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const { agentService } = await import("@/services/agentAdapter");
        const status = await agentService.getStatus();
        setServerBusy(status.is_busy);
      } catch {
        // Silently fail status check
      }
    };

    const timer = setInterval(checkStatus, 5000);
    checkStatus();
    return () => clearInterval(timer);
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: "SET_QUERY", payload: e.target.value });
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }, [dispatch]);

  const handleSubmit = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const trimmedQuery = query.trim();
      if (trimmedQuery && !isProcessing && !serverBusy) {
        void analyzeReal(trimmedQuery);
      }
    }
  }, [query, isProcessing, analyzeReal, serverBusy]);

  const inputDisabled = isProcessing || serverBusy;

  const inputClasses = [
    "w-full h-14 bg-[#111]/80 border-2 rounded-xl px-12 text-sm text-white/90 font-mono",
    "placeholder:text-white/25 placeholder:italic placeholder:font-sans",
    "nexus-input outline-none transition-all duration-200",
    serverBusy ? "border-amber-500/50" : "border-[#ff8c00]/50",
    isSubmitFlash ? "submit-flash" : "",
    inputDisabled ? "nexus-processing opacity-80" : "",
  ].join(" ");

  return (
    <div className="mb-4 shrink-0">
      <div className="flex items-center gap-2 mb-2 justify-between">
        <div className="flex items-center gap-2">
          <div className={`size-1.5 rounded-full ${serverBusy ? "bg-amber-500" : "bg-[#ff8c00]"} blink-dot`} />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">
            {serverBusy ? "System Busy — Analyzing..." : "The Nexus Input"}
          </span>
        </div>
        {serverBusy && !isProcessing && (
          <span className="text-[8px] text-amber-500/80 font-mono animate-pulse">Vui lòng đợi giây lát...</span>
        )}
      </div>
      <div className="relative">
        <input
          ref={nexusRef}
          type="text"
          value={query}
          onChange={handleChange}
          onKeyDown={handleSubmit}
          onFocus={() => dispatch({ type: "SET_FOCUSED", payload: true })}
          onBlur={() => dispatch({ type: "SET_FOCUSED", payload: false })}
          placeholder={serverBusy ? "Hệ thống đang bận xử lý dữ liệu..." : "Nhập thông tin, yêu cầu hoặc dán link..."}
          className={inputClasses}
          disabled={inputDisabled}
        />
        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 size-4 transition-colors duration-200 ${isFocused ? "text-[#ff8c00]" : "text-[#00ff88]/60"}`} />
        <kbd
          className={`absolute right-4 top-1/2 -translate-y-1/2 bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] text-white/30 font-mono transition-opacity duration-300 ${query ? "opacity-0" : "opacity-100"}`}
        >
          {serverBusy ? "WAIT" : "ENTER"}
        </kbd>
      </div>
    </div>
  );
}

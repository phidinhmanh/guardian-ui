"use client";
import { useRef, useCallback, type RefObject } from "react";
import { Search } from "lucide-react";
import { useGuardian, useGuardianDispatch, useSubmitPipeline } from "@/stores/GuardianStore";

export function NexusInput({ nexusRef }: { nexusRef: RefObject<HTMLInputElement | null> }) {
  const { query, isFocused, isProcessing, isSubmitFlash } = useGuardian();
  const dispatch = useGuardianDispatch();
  const runPipeline = useSubmitPipeline();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: "SET_QUERY", payload: e.target.value });
    if (debounceRef.current) clearTimeout(debounceRef.current);
    // After 0.5s of no typing, border pulse (handled via CSS class)
  }, [dispatch]);

  const handleSubmit = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" && query.trim() && !isProcessing) {
      runPipeline(query);
    }
  }, [query, isProcessing, runPipeline]);

  const inputClasses = [
    "w-full h-14 bg-[#111]/80 border-2 border-[#ff8c00]/50 rounded-xl px-12 text-sm text-white/90 font-mono",
    "placeholder:text-white/25 placeholder:italic placeholder:font-sans",
    "nexus-input outline-none transition-all duration-200",
    isSubmitFlash ? "submit-flash" : "",
    isProcessing ? "nexus-processing opacity-80" : "",
  ].join(" ");

  return (
    <div className="mb-4 shrink-0">
      <div className="flex items-center gap-2 mb-2">
        <div className="size-1.5 rounded-full bg-[#ff8c00] blink-dot" />
        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">The Nexus Input</span>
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
          placeholder="Nhập thông tin, yêu cầu hoặc dán link để Guardian phân tích..."
          className={inputClasses}
          disabled={isProcessing}
        />
        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 size-4 transition-colors duration-200 ${isFocused ? "text-[#ff8c00]" : "text-[#00ff88]/60"}`} />
        <kbd
          className={`absolute right-4 top-1/2 -translate-y-1/2 bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] text-white/30 font-mono transition-opacity duration-300 ${query ? "opacity-0" : "opacity-100"}`}
        >
          ⌘ K
        </kbd>
      </div>
    </div>
  );
}

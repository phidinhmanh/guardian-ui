export type Verdict = "REAL" | "FAKE" | "UNCERTAIN" | "UNKNOWN";

export function getVerdictColor(verdict: string) {
  switch (verdict) {
    case "REAL": return "text-[#00ff88]";
    case "FAKE": return "text-red-400";
    case "UNCERTAIN": return "text-amber-400";
    default: return "text-zinc-500";
  }
}

export function getVerdictShadow(verdict: string) {
  switch (verdict) {
    case "REAL": return "rgba(0, 255, 136, 0.5)";
    case "FAKE": return "rgba(239, 68, 68, 0.5)";
    case "UNCERTAIN": return "rgba(245, 158, 11, 0.5)";
    default: return "rgba(255, 255, 255, 0.2)";
  }
}

export function getVerdictGradient(verdict: string) {
  switch (verdict) {
    case "REAL": return "from-[#00ff88]/10";
    case "FAKE": return "from-red-500/10";
    case "UNCERTAIN": return "from-amber-500/10";
    default: return "from-zinc-500/10";
  }
}

"use client";

import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface VerdictCardProps {
  verdict: "REAL" | "FAKE" | "UNCERTAIN" | "UNKNOWN";
  confidence: number; // 0-100
  reasoning: string;
  references?: { label: string; date: string }[];
}

const verdictConfig = {
  REAL: {
    color: "text-[#00ff88]",
    glow: "drop-shadow-[0_0_20px_rgba(0,255,136,0.6)]",
    badgeBg: "bg-[#00ff88]/10 border-[#00ff88]/30 text-[#00ff88]",
    barBg: "bg-[#00ff88]",
    barShadow: "rgba(0,255,136,0.6)",
    gradient: "from-[#00ff88]/10",
    textShadow: ["0 0 15px rgba(0,255,136,0.4)", "0 0 35px rgba(0,255,136,0.9)", "0 0 15px rgba(0,255,136,0.4)"],
  },
  FAKE: {
    color: "text-red-400",
    glow: "drop-shadow-[0_0_20px_rgba(239,68,68,0.6)]",
    badgeBg: "bg-red-500/10 border-red-500/30 text-red-400",
    barBg: "bg-red-500",
    barShadow: "rgba(239,68,68,0.6)",
    gradient: "from-red-500/10",
    textShadow: ["0 0 15px rgba(239,68,68,0.4)", "0 0 35px rgba(239,68,68,0.9)", "0 0 15px rgba(239,68,68,0.4)"],
  },
  UNCERTAIN: {
    color: "text-amber-400",
    glow: "drop-shadow-[0_0_20px_rgba(245,158,11,0.6)]",
    badgeBg: "bg-amber-500/10 border-amber-500/30 text-amber-400",
    barBg: "bg-amber-500",
    barShadow: "rgba(245,158,11,0.6)",
    gradient: "from-amber-500/10",
    textShadow: ["0 0 15px rgba(245,158,11,0.4)", "0 0 35px rgba(245,158,11,0.9)", "0 0 15px rgba(245,158,11,0.4)"],
  },
  UNKNOWN: {
    color: "text-zinc-400",
    glow: "drop-shadow-[0_0_20px_rgba(161,161,170,0.6)]",
    badgeBg: "bg-zinc-500/10 border-zinc-500/30 text-zinc-400",
    barBg: "bg-zinc-500",
    barShadow: "rgba(161,161,170,0.6)",
    gradient: "from-zinc-500/10",
    textShadow: ["0 0 15px rgba(161,161,170,0.4)", "0 0 35px rgba(161,161,170,0.9)", "0 0 15px rgba(161,161,170,0.4)"],
  },
};

export function VerdictCard({
  verdict,
  confidence,
  reasoning,
  references = [],
}: VerdictCardProps) {
  const config = verdictConfig[verdict];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full"
    >
      <Card className="glass-card relative overflow-hidden">
        {/* Ambient glow background */}
        <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${config.gradient} via-transparent to-transparent`} />

        <CardHeader className="relative flex flex-row items-start justify-between gap-4 pb-2">
          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">
              Verdict
            </p>

            {/* Main verdict text with neon glow */}
            <motion.h2
              className={`font-console text-6xl font-black tracking-tight ${config.color} ${config.glow}`}
              animate={{
                textShadow: config.textShadow,
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {verdict}
            </motion.h2>
          </div>

          {/* Shield badge icon */}
          <motion.div
            className="flex flex-col items-center gap-1"
            animate={{ rotate: [0, 2, -2, 0], y: [0, -5, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <img src="/assets/icons/authority-seal-gold.png" alt="Authority Seal" className="size-20 object-contain drop-shadow-[0_0_15px_rgba(255,215,0,0.4)]" />
            <span className="mt-1 text-center text-[10px] font-bold uppercase leading-tight tracking-wider text-amber-500/80">
              Nguồn<br />Chính Thống
            </span>
          </motion.div>
        </CardHeader>

        <CardContent className="relative flex flex-col gap-5 pt-4">
          {/* Confidence gauge */}
          <div className="flex flex-col gap-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              Độ Tin Cậy
            </p>
            <div className="flex items-center gap-4">
              {/* Segmented bar */}
              <div className="flex h-6 flex-1 items-center gap-1">
                {Array.from({ length: 30 }).map((_, i) => {
                  const isActive = i < Math.round((confidence / 100) * 30);
                  return (
                    <motion.div
                      key={i}
                      className={`h-full flex-1 rounded-[1px] ${
                        isActive ? config.barBg : "bg-zinc-800/50"
                      }`}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: i * 0.02, duration: 0.3 }}
                      style={{
                        boxShadow: isActive ? `0 0 8px ${config.barShadow}` : "none",
                      }}
                    />
                  );
                })}
              </div>
              <motion.span
                className={`font-console text-2xl font-bold ${config.color}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                {confidence}%
              </motion.span>
            </div>
          </div>

          {/* Reasoning section */}
          <div className="flex flex-col gap-2 mt-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              Lập Luận Chính
            </p>
            <p className="text-sm leading-relaxed text-zinc-300">
              {reasoning}
            </p>

            {/* Highlighted references */}
            {references.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {references.map((ref, i) => (
                  <Badge
                    key={i}
                    variant="outline"
                    className={`font-mono text-xs ${config.badgeBg}`}
                  >
                    {ref.label}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Timestamp */}
          <div className="mt-2 flex items-center justify-between border-t border-zinc-800/60 pt-4 text-[11px] font-mono text-zinc-500">
            <span>Thời gian phân tích: 00:01:42</span>
            <span>10:15:27 | 24/05/2025</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

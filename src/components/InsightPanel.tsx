"use client";
import { useState, useCallback } from "react";
import { Play, Square, Volume2, VolumeX, Bell, ChevronDown, ExternalLink, MapPin, Loader2, Settings, LogOut, User } from "lucide-react";
import { useGuardian, useGuardianDispatch } from "@/stores/GuardianStore";
import { VerdictCard } from "./VerdictCard";
import { DashboardSection } from "@/lib/dashboard";

type EvidenceView = {
  avatar: string;
  name: string;
  url: string;
  date: string;
  match: string;
  quote: string;
  author?: string;
  citations?: number;
};

function pickEvidenceAvatar(authority: "high" | "medium" | "low", url?: string) {
  const urlLower = (url || "").toLowerCase();
  
  // 1. Government / Official state sources
  if (urlLower.includes(".gov.vn") || urlLower.includes("chinhphu.vn")) return "/assets/icons/source-gov-building.png";
  if (urlLower.includes("quochoi") || urlLower.includes("congan")) return "/assets/icons/source-national-emblem.png";

  // 2. High Authority / Verified Press
  if (authority === "high") {
    if (urlLower.includes("vnexpress") || urlLower.includes("tuoitre") || urlLower.includes("thanhnien") || urlLower.includes("vtv")) {
      return "/assets/icons/source-verified-press.png";
    }
    return "/assets/icons/source-national-emblem.png";
  }

  // 3. Social Media & Intelligence
  if (urlLower.includes("facebook.com") || urlLower.includes("fb.com")) return "/assets/icons/source-facebook.png";
  if (urlLower.includes("twitter.com") || urlLower.includes("tiktok.com") || urlLower.includes("youtube.com")) {
    return "/assets/icons/source-social-intelligence.png";
  }

  // 4. News Portals & Electronic Press
  if (urlLower.includes("news") || urlLower.includes("bao") || urlLower.includes("star") || urlLower.includes("zing") || urlLower.includes("kenh14")) {
    return "/assets/icons/source-news-portal.png";
  }

  // Fallback
  return "/assets/icons/source-open-web.png";
}

function buildEvidenceViews(result: ReturnType<typeof useGuardian>["result"]): EvidenceView[] {
  if (!result) return [];
  return result.claims.flatMap((claim) =>
    (claim.evidence || []).map((evidence) => ({
      avatar: pickEvidenceAvatar(evidence.authority, evidence.url),
      name: evidence.source || "Unknown source",
      url: evidence.url || evidence.source || "Không có URL",
      date: "Live",
      match: `${Math.round(claim.confidence * 100)}%`,
      quote: evidence.content || claim.reasoning || claim.claim,
      author: evidence.authority.toUpperCase(),
      citations: 0,
    })),
  );
}

function safeExternalUrl(url: string) {
  if (!url || url === "Không có URL") return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `https://${url}`;
}

function getDisplayEvidence(result: ReturnType<typeof useGuardian>["result"], showMore: boolean) {
  const evidence = buildEvidenceViews(result);
  return showMore ? evidence : evidence.slice(0, 3);
}

function getRemainingEvidenceCount(result: ReturnType<typeof useGuardian>["result"]) {
  return Math.max(0, buildEvidenceViews(result).length - 3);
}

function getEvidenceCount(result: ReturnType<typeof useGuardian>["result"]) {
  return buildEvidenceViews(result).length;
}

export function InsightPanel() {
  const { presentationMode, soundOn, notificationsOpen, profileOpen, notifications, expandedCards, showMore, result } = useGuardian();
  const dispatch = useGuardianDispatch();
  const visibleEvidence = getDisplayEvidence(result, showMore);

  return (
    <aside className={`shrink-0 flex flex-col h-full bg-[#0c0c0c] border-l border-white/[0.06] transition-all duration-300 ${presentationMode ? "w-[400px]" : "w-[340px]"}`}>
      {/* ─── Top Controls ─── */}
      <div className="h-14 px-4 flex justify-end items-center gap-2 border-b border-white/[0.06] shrink-0">
        {/* Presentation Mode */}
        <button
          className={`h-8 px-3 rounded-full border text-[10px] font-medium flex items-center gap-1.5 transition-all duration-200 ${
            presentationMode
              ? "bg-red-500/15 border-red-500/40 text-red-400 hover:bg-red-500/25"
              : "bg-white/[0.03] border-white/10 text-white/60 hover:bg-white/[0.06]"
          }`}
          onClick={(e) => { e.stopPropagation(); dispatch({ type: "TOGGLE_PRESENTATION" }); }}
        >
          {presentationMode ? <><Square className="size-3" />EXIT PRESENTATION</> : <><Play className="size-3" />PRESENTATION MODE</>}
        </button>

        {/* Sound toggle */}
        <button
          className="size-8 rounded-full border border-white/10 bg-white/[0.03] text-white/40 flex items-center justify-center hover:text-white/70 transition-colors relative"
          onClick={(e) => { e.stopPropagation(); dispatch({ type: "TOGGLE_SOUND" }); }}
          title={soundOn ? "Âm thanh: Bật" : "Âm thanh: Tắt"}
        >
          {soundOn ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5 text-red-400" />}
        </button>

        {/* Bell */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            className="size-8 rounded-full border border-white/10 bg-white/[0.03] text-white/40 flex items-center justify-center hover:text-white/70 transition-colors bell-shake relative"
            onClick={() => dispatch({ type: "TOGGLE_NOTIFICATIONS" })}
          >
            <Bell className="size-3.5" />
            {notifications.some((n) => !n.read) && <div className="absolute top-1 right-1 size-2 rounded-full bg-red-500 border border-[#0c0c0c]" />}
          </button>
          {notificationsOpen && <NotificationDropdown />}
        </div>

        {/* AI Avatar */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            className={`size-8 rounded-full border text-[#00ff88] font-bold text-[11px] flex items-center justify-center transition-all duration-200 ${
              profileOpen ? "border-[#00ff88]/60 shadow-[0_0_12px_rgba(0,255,136,0.3)]" : "border-white/10 bg-white/[0.03] hover:shadow-[0_0_12px_rgba(0,255,136,0.3)]"
            }`}
            onClick={() => dispatch({ type: "TOGGLE_PROFILE" })}
          >
            <img src="/assets/icons/ai-profile-avatar.png" alt="AI Avatar" className="size-full object-cover rounded-full" />
          </button>
          {profileOpen && <ProfileDropdown />}
        </div>
      </div>

      {/* ─── Scrollable content ─── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
        <DashboardSection title="The Verdict Insight" />

        <VerdictCardInner />

        {/* ─── Evidence Panel ─── */}
        <DashboardSection title="Evidence Panel" color="rgba(255,255,255,0.3)" />

        <div className="flex flex-col gap-0">
          {visibleEvidence.map((e, i) => (
            <EvidenceCard key={`${e.url}-${i}`} data={e} index={i} isExpanded={expandedCards.includes(i)} delay={`${0.05 * (i + 1)}s`} />
          ))}
          {!visibleEvidence.length && (
            <div className="p-3 text-[11px] text-white/35 border border-white/[0.06] rounded-lg bg-[#1a1a1a]/40">
              Chưa có bằng chứng hiển thị. Hãy chạy phân tích để nhận dữ liệu thực từ backend.
            </div>
          )}
        </div>

        <LoadMoreButton remainingCount={getRemainingEvidenceCount(result)} totalEvidence={getEvidenceCount(result)} />
      </div>
    </aside>
  );
}

/* ─── Verdict Card ─── */
function VerdictCardInner() {
  const { result } = useGuardian();
  const displayVerdict = result?.verdict || "UNKNOWN";
  const confidence = Math.round((result?.confidence ?? 0) * 100);
  const reasoning = result?.claims?.map((c) => c.reasoning).filter(Boolean).join(" ") || "Chưa có kết quả. Nhập nội dung để phân tích.";
  return (
    <VerdictCard
      verdict={displayVerdict}
      confidence={confidence}
      reasoning={reasoning}
    />
  );
}

/* ─── Evidence Card ─── */
function EvidenceCard({ data, index, isExpanded, delay }: { data: EvidenceView; index: number; isExpanded: boolean; delay: string }) {
  const dispatch = useGuardianDispatch();
  const [hovered, setHovered] = useState(false);
  const externalUrl = safeExternalUrl(data.url);

  return (
    <div
      className={`stagger-reveal p-3 bg-[#1a1a1a]/60 border-b border-white/[0.06] transition-all duration-200 cursor-pointer group ${hovered ? "bg-[#1f1f1f]/80 border-l-[3px] border-l-[#00ff88]/60" : ""}`}
      style={{ animationDelay: delay }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => dispatch({ type: "TOGGLE_CARD", payload: index })}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2.5">
          <div className={`size-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center p-1.5 shrink-0 transition-transform duration-200 ${hovered ? "scale-105" : ""}`}>
            <img src={data.avatar} alt={data.name} className="size-full object-contain" />
          </div>
          <div>
            <p className="text-[12px] font-semibold text-white/80">{data.name}</p>
            <p className="text-[9px] text-white/25 font-mono">{data.url} • {data.date}</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[8px] text-white/25 uppercase tracking-wider">Độ khớp</span>
          <span className={`text-[#00ff88] font-bold font-mono text-base transition-all duration-200 ${hovered ? "text-shadow-[0_0_10px_rgba(0,255,136,0.5)]" : ""}`} style={{ textShadow: hovered ? "0 0 10px rgba(0,255,136,0.5)" : "0 0 6px rgba(0,255,136,0.3)" }}>
            {data.match}
          </span>
        </div>
      </div>
      <p className={`text-[10px] text-white/30 font-mono leading-relaxed bg-white/[0.02] rounded p-2 border border-white/[0.03] transition-all duration-300 ${isExpanded ? "text-white/50 border-white/10 bg-white/[0.04]" : "line-clamp-3"}`}>
        {data.quote}
      </p>

      <div className="flex justify-end mt-1.5">
        <span className={`text-[10px] font-mono transition-all duration-200 ${hovered ? "text-[#00ff88]" : "text-white/15"}`}>
          {isExpanded ? "COLLAPSE [-]" : "READ MORE [+]"}
        </span>
      </div>

      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-white/[0.06] space-y-3" style={{ animation: "staggerReveal 0.3s ease-out" }}>
          <div className="flex flex-wrap gap-2">
            {externalUrl && (
              <button
                className="text-[9px] text-[#00ff88] bg-[#00ff88]/10 border border-[#00ff88]/20 px-2.5 py-1.5 rounded hover:bg-[#00ff88]/20 transition-all flex items-center gap-1.5"
                onClick={(e) => { e.stopPropagation(); window.open(externalUrl, "_blank"); }}
              >
                <ExternalLink className="size-3" /> TRUY CẬP NGUỒN GỐC
              </button>
            )}
            <button className="text-[9px] text-[#00ff88]/60 bg-white/[0.03] border border-white/[0.06] px-2.5 py-1.5 rounded hover:text-[#00ff88] hover:border-[#00ff88]/30 transition-all flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
              <MapPin className="size-3" /> ĐỊNH VỊ TRÊN MINDMAP
            </button>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-[9px] text-white/25 font-mono">
            <div className="flex items-center gap-1.5">
              <span className="text-white/10">AUTHORITY:</span>
              <span className={`px-1 rounded ${data.author === "HIGH" ? "bg-emerald-500/10 text-emerald-500" : "bg-white/5 text-white/50"}`}>{data.author || "MEDIUM"}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-white/10">CITATIONS:</span>
              <span className="text-white/50">{data.citations ?? 0}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-white/10">TIMESTAMP:</span>
              <span className="text-white/50">2026-05-07 21:15</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Load More ─── */
function LoadMoreButton({ remainingCount, totalEvidence }: { remainingCount: number; totalEvidence: number }) {
  const { showMore, isLoadingMore } = useGuardian();
  const dispatch = useGuardianDispatch();

  const handleClick = useCallback(() => {
    if (showMore) {
      dispatch({ type: "SET_SHOW_MORE", payload: false });
      return;
    }
    dispatch({ type: "SET_LOADING_MORE", payload: true });
    setTimeout(() => {
      dispatch({ type: "SET_LOADING_MORE", payload: false });
      dispatch({ type: "SET_SHOW_MORE", payload: true });
    }, 300);
  }, [showMore, dispatch]);

  if (totalEvidence <= 3) return null;

  return (
    <button
      className="w-full mt-3 py-2.5 text-[11px] text-[#00ff88]/60 hover:text-[#00ff88] transition-colors text-center font-medium flex items-center justify-center gap-2"
      onClick={handleClick}
      disabled={isLoadingMore}
    >
      {isLoadingMore ? (
        <><Loader2 className="size-3 animate-spin text-[#00ff88]" /> Đang tải...</>
      ) : showMore ? (
        <>Thu gọn <ChevronDown className="size-3 rotate-180" /></>
      ) : (
        <>Xem thêm {remainingCount} nguồn khác <ChevronDown className="size-3" /></>
      )}
    </button>
  );
}

/* ─── Notification Dropdown ─── */
function NotificationDropdown() {
  const { notifications } = useGuardian();
  const dispatch = useGuardianDispatch();

  return (
    <div className="absolute right-0 top-10 w-[280px] bg-[#0e0e0e] border border-white/[0.06] rounded-lg shadow-2xl z-50 dropdown-animate">
      <div className="p-3 border-b border-white/[0.06] flex justify-between items-center">
        <span className="text-[11px] font-bold text-white/70">Thông báo</span>
        <button onClick={() => dispatch({ type: "MARK_ALL_READ" })} className="text-[9px] text-[#00ff88]/60 hover:text-[#00ff88] transition-colors">Đã đọc tất cả</button>
      </div>
      <div className="max-h-[200px] overflow-y-auto custom-scrollbar">
        {notifications.map((n) => (
          <div key={n.id} className={`flex items-start gap-2 px-3 py-2.5 border-b border-white/[0.03] transition-colors hover:bg-white/[0.02] ${n.read ? "opacity-50" : ""}`}>
            <span className="text-sm">{n.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-white/70 leading-relaxed">{n.text}</p>
              <p className="text-[8px] text-white/25 mt-0.5">{n.time}</p>
            </div>
            {!n.read && <div className="size-1.5 rounded-full bg-[#00ff88] mt-1 shrink-0" />}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Profile Dropdown ─── */
function ProfileDropdown() {
  return (
    <div className="absolute right-0 top-10 w-[200px] bg-[#0e0e0e] border border-white/[0.06] rounded-lg shadow-2xl z-50 dropdown-animate">
      <div className="p-3 border-b border-white/[0.06]">
        <p className="text-[12px] font-bold text-white/80">Guardian Admin</p>
        <p className="text-[9px] text-white/30">System Operator</p>
      </div>
      <div className="py-1">
        <button className="w-full text-left px-3 py-2 text-[11px] text-white/50 hover:text-white/80 hover:bg-white/[0.03] transition-colors flex items-center gap-2"><User className="size-3.5" /> Hồ sơ</button>
        <button className="w-full text-left px-3 py-2 text-[11px] text-white/50 hover:text-white/80 hover:bg-white/[0.03] transition-colors flex items-center gap-2"><Settings className="size-3.5" /> Cài đặt</button>
        <button className="w-full text-left px-3 py-2 text-[11px] text-red-400/60 hover:text-red-400 hover:bg-white/[0.03] transition-colors flex items-center gap-2"><LogOut className="size-3.5" /> Đăng xuất</button>
      </div>
    </div>
  );
}

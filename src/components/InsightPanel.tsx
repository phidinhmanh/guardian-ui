"use client";
import { useState, useCallback } from "react";
import { Play, Square, Volume2, VolumeX, Bell, Landmark, X, ChevronDown, ExternalLink, MapPin, Loader2, Settings, LogOut, User } from "lucide-react";
import { useGuardian, useGuardianDispatch } from "@/stores/GuardianStore";

/* ─── Evidence data ─── */
const EVIDENCE_BASE = [
  { avatar: "🇻🇳", name: "Cổng TTĐT Chính phủ", url: "www.chinhphu.vn", date: "15/04/2024", match: "98%", quote: '"... Thủ tướng Chính phủ ban hành Quyết định số 1234/QĐ-TTg ngày 15/04/2024 về việc ..."', author: "VP Chính phủ", citations: 47 },
  { avatar: "⭐", name: "Báo Nhân Dân", url: "nhandan.vn", date: "15/04/2024", match: "96%", quote: '"... Quyết định 1234/QĐ-TTg được Thủ tướng Chính phủ ký ban hành ngày 15/04/2024 ..."', author: "Ban Biên tập", citations: 35 },
  { avatar: "TTX", name: "Thông tấn xã Việt Nam", url: "vnanet.vn", date: "15/04/2024", match: "95%", quote: '"... Văn phòng Chính phủ thông báo về Quyết định số 1234/QĐ-TTg ngày 15/04/2024 ..."', author: "TTXVN", citations: 28 },
];

const EVIDENCE_MORE = [
  { avatar: "📰", name: "VnExpress", url: "vnexpress.net", date: "16/04/2024", match: "93%", quote: '"... Theo Quyết định 1234/QĐ-TTg, các chính sách mới sẽ được áp dụng từ ngày ..."', author: "Phòng Chính trị", citations: 22 },
  { avatar: "📺", name: "VTV News", url: "vtv.vn", date: "15/04/2024", match: "92%", quote: '"... Chính phủ vừa ban hành quyết định quan trọng số 1234/QĐ-TTg ..."', author: "VTV Digital", citations: 19 },
  { avatar: "📻", name: "VOV", url: "vov.vn", date: "16/04/2024", match: "91%", quote: '"... Quyết định mới của Thủ tướng Chính phủ đã nhận được sự đồng thuận ..."', author: "VOV Online", citations: 15 },
];

export function InsightPanel() {
  const { presentationMode, soundOn, notificationsOpen, profileOpen, notifications, expandedCards, showMore, isLoadingMore } = useGuardian();
  const dispatch = useGuardianDispatch();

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
            AI
          </button>
          {profileOpen && <ProfileDropdown />}
        </div>
      </div>

      {/* ─── Scrollable content ─── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="size-1.5 rounded-full bg-[#00ff88] blink-dot" />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/50">The Verdict Insight</span>
        </div>

        <VerdictCard />

        {/* ─── Evidence Panel ─── */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/30">Evidence Panel</span>
        </div>

        <div className="flex flex-col gap-0">
          {EVIDENCE_BASE.map((e, i) => (
            <EvidenceCard key={i} data={e} index={i} isExpanded={expandedCards.includes(i)} delay={`${0.1 * (i + 1)}s`} />
          ))}
          {showMore && EVIDENCE_MORE.map((e, i) => (
            <EvidenceCard key={`more-${i}`} data={e} index={i + 3} isExpanded={expandedCards.includes(i + 3)} delay={`${0.05 * (i + 1)}s`} />
          ))}
        </div>

        <LoadMoreButton />
      </div>
    </aside>
  );
}

/* ─── Verdict Card ─── */
function VerdictCard() {
  const [badgeHovered, setBadgeHovered] = useState(false);
  const [progressHovered, setProgressHovered] = useState(false);

  return (
    <div className="glass-card rounded-xl p-5 mb-5 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#00ff88]/[0.03] to-transparent pointer-events-none" />
      <div className="relative flex justify-between items-start mb-4">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/30 mb-1">Verdict Card</p>
          <p className="text-[9px] uppercase text-white/20 mb-1">Verdict</p>
          <h2 className="text-[48px] font-black leading-none tracking-tight shimmer-text verdict-text-glow cursor-default" style={{ fontFamily: "Inter,sans-serif" }}>
            REAL
          </h2>
        </div>
        {/* Gold Badge */}
        <div
          className={`flex flex-col items-center gap-1 mt-1 cursor-default ${badgeHovered ? "wobble-hover" : ""}`}
          onMouseEnter={() => setBadgeHovered(true)}
          onMouseLeave={() => setBadgeHovered(false)}
          style={badgeHovered ? { animation: "wobble 0.6s ease-in-out", filter: "drop-shadow(0 0 12px rgba(212,160,23,0.6))" } : {}}
        >
          <div className="relative">
            <svg width="48" height="52" viewBox="0 0 48 52">
              <polygon points="24,2 44,14 44,38 24,50 4,38 4,14" fill="none" stroke="#d4a017" strokeWidth="2" opacity="0.8" />
              <polygon points="24,6 40,16 40,36 24,46 8,36 8,16" fill="#d4a017" fillOpacity="0.15" />
            </svg>
            <Landmark className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-5 text-[#d4a017]" />
          </div>
          <span className="text-[7px] font-bold uppercase tracking-wider text-[#d4a017] text-center leading-tight">Nguồn<br />Chính Thống</span>
          {badgeHovered && (
            <div className="guardian-tooltip" style={{ bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap" }}>
              Được xác nhận bởi nguồn chính thống Nhà nước
            </div>
          )}
        </div>
      </div>

      {/* Confidence */}
      <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/30 mb-2">Độ Tin Cậy</p>
      <div
        className="flex items-center gap-3 mb-4 relative"
        onMouseEnter={() => setProgressHovered(true)}
        onMouseLeave={() => setProgressHovered(false)}
      >
        <div className="flex h-5 flex-1 items-center gap-[2px]">
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className={`h-full flex-1 rounded-[1px] transition-all duration-200 ${i < 27 ? "bg-[#00ff88]" : "bg-white/[0.06]"}`}
              style={{
                boxShadow: i < 27 ? (progressHovered ? "0 0 8px rgba(0,255,136,0.7)" : "0 0 4px rgba(0,255,136,0.4)") : "none",
                animationDelay: `${i * 30}ms`,
              }}
            />
          ))}
        </div>
        <span className={`font-mono text-xl font-bold text-white transition-transform duration-200 ${progressHovered ? "scale-105" : ""}`}>90%</span>
        {progressHovered && (
          <div className="guardian-tooltip" style={{ bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)" }}>
            Độ tin cậy: 90% — Dựa trên 15 nguồn đối chiếu
          </div>
        )}
      </div>

      {/* Reasoning */}
      <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/50 mb-2">Lập Luận Chính</p>
      <p className="text-[12px] leading-relaxed text-white/50 mb-3">
        Thông tin được xác thực dựa trên dữ liệu từ các cơ quan nhà nước và báo chí chính thống.
        Quyết định số <InlineTag text="1234/QĐ-TTg" /> ban hành ngày
        <InlineTag text="15/04/2024" /> bởi
        <InlineTag text="Thủ tướng Chính phủ" /> là căn cứ pháp lý chính thức.
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 text-[10px] font-mono text-white/25">
        <span>Thời gian phân tích: 00:01:42</span>
        <span>10:15:27 <span className="mx-1 text-white/10">|</span> 24/05/2025</span>
      </div>
    </div>
  );
}

/* ─── Inline tag (1234/QĐ-TTg etc) ─── */
function InlineTag({ text }: { text: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <span
      className={`inline-block bg-[#00ff88]/10 border text-[#00ff88] text-[11px] px-1.5 py-0.5 rounded font-mono mx-0.5 cursor-pointer transition-all duration-200 ${hovered ? "border-[#00ff88]/60 shadow-[0_0_8px_rgba(0,255,136,0.3)] bg-[#00ff88]/20" : "border-[#00ff88]/30"}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => window.open("https://vanban.chinhphu.vn", "_blank")}
      title="Click để tra cứu văn bản pháp lý"
    >
      {text}
      {hovered && (
        <span className="guardian-tooltip" style={{ bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)", position: "absolute" }}>
          Click để tra cứu văn bản pháp lý
        </span>
      )}
    </span>
  );
}

/* ─── Evidence Card ─── */
function EvidenceCard({ data, index, isExpanded, delay }: { data: typeof EVIDENCE_BASE[0]; index: number; isExpanded: boolean; delay: string }) {
  const dispatch = useGuardianDispatch();
  const [hovered, setHovered] = useState(false);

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
          <div className={`size-9 rounded-full bg-red-900/30 border border-red-500/20 flex items-center justify-center text-sm shrink-0 transition-transform duration-200 ${hovered ? "scale-105" : ""}`}>
            {data.avatar === "TTX" ? <span className="text-[7px] text-white/60 font-bold">TTX•VN</span> : data.avatar}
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
      <p className="text-[10px] text-white/30 font-mono leading-relaxed bg-white/[0.02] rounded p-2 border border-white/[0.03]">{data.quote}</p>

      {/* Expand arrow / chevron */}
      <div className="flex justify-end mt-1.5">
        <span className={`text-xs transition-all duration-200 ${hovered ? "text-[#00ff88]/60" : "text-white/15"} ${isExpanded ? "rotate-90" : ""}`} style={{ display: "inline-block", transform: `translateX(${hovered && !isExpanded ? "4px" : "0"}) ${isExpanded ? "rotate(90deg)" : ""}`, transition: "all 200ms" }}>
          ›
        </span>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-white/[0.06] space-y-2" style={{ animation: "staggerReveal 0.3s ease-out" }}>
          <p className="text-[10px] text-white/40 leading-relaxed">{data.quote} Đây là trích dẫn đầy đủ từ nguồn gốc bài viết, cung cấp bối cảnh chi tiết hơn về nội dung xác minh.</p>
          <div className="flex gap-2">
            <button
              className="text-[9px] text-[#00ff88] bg-[#00ff88]/10 border border-[#00ff88]/20 px-2 py-1 rounded hover:bg-[#00ff88]/20 transition-colors flex items-center gap-1"
              onClick={(e) => { e.stopPropagation(); window.open(`https://${data.url}`, "_blank"); }}
            >
              <ExternalLink className="size-3" /> Xem nguồn gốc
            </button>
            <button className="text-[9px] text-[#00ff88]/60 bg-white/[0.03] border border-white/[0.06] px-2 py-1 rounded hover:text-[#00ff88] transition-colors flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <MapPin className="size-3" /> Highlight trong Mind Map
            </button>
          </div>
          <div className="flex gap-4 text-[9px] text-white/25">
            <span>Tác giả: <span className="text-white/50">{(data as typeof EVIDENCE_BASE[0] & { author?: string }).author || "N/A"}</span></span>
            <span>Trích dẫn: <span className="text-white/50">{(data as typeof EVIDENCE_BASE[0] & { citations?: number }).citations || 0}</span></span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Load More ─── */
function LoadMoreButton() {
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
    }, 800);
  }, [showMore, dispatch]);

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
        <>Xem thêm 12 nguồn khác <ChevronDown className="size-3" /></>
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

"use client";
import { Play, Volume2, Bell, Landmark } from "lucide-react";

export function InsightPanel() {
  return (
    <aside className="w-[340px] shrink-0 flex flex-col h-full bg-[#0c0c0c] border-l border-white/[0.06]">
      {/* Top Controls */}
      <div className="h-14 px-4 flex justify-end items-center gap-2 border-b border-white/[0.06] shrink-0">
        <button className="h-8 px-3 rounded-full border border-white/10 bg-white/[0.03] text-white/60 text-[10px] font-medium flex items-center gap-1.5 hover:bg-white/[0.06] transition-colors">
          <Play className="size-3" />PRESENTATION MODE
        </button>
        <button className="size-8 rounded-full border border-white/10 bg-white/[0.03] text-white/40 flex items-center justify-center hover:text-white/70 transition-colors">
          <Volume2 className="size-3.5" />
        </button>
        <button className="size-8 rounded-full border border-white/10 bg-white/[0.03] text-white/40 flex items-center justify-center relative hover:text-white/70 transition-colors">
          <Bell className="size-3.5" />
          <div className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#00ff88]" />
        </button>
        <button className="size-8 rounded-full border border-white/10 bg-white/[0.03] text-[#00ff88] font-bold text-[11px] flex items-center justify-center">AI</button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
        {/* Verdict Insight Label */}
        <div className="flex items-center gap-2 mb-4">
          <div className="size-1.5 rounded-full bg-[#00ff88] blink-dot" />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/50">The Verdict Insight</span>
        </div>

        {/* Verdict Card */}
        <div className="glass-card rounded-xl p-5 mb-5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#00ff88]/[0.03] to-transparent pointer-events-none" />
          <div className="relative flex justify-between items-start mb-4">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/30 mb-1">Verdict Card</p>
              <p className="text-[9px] uppercase text-white/20 mb-1">Verdict</p>
              <h2 className="text-[48px] font-black text-[#00ff88] leading-none tracking-tight verdict-text-glow" style={{fontFamily:'Inter,sans-serif'}}>REAL</h2>
            </div>
            {/* Gold Badge */}
            <div className="flex flex-col items-center gap-1 mt-1">
              <div className="relative">
                <svg width="48" height="52" viewBox="0 0 48 52">
                  <polygon points="24,2 44,14 44,38 24,50 4,38 4,14" fill="none" stroke="#d4a017" strokeWidth="2" opacity="0.8"/>
                  <polygon points="24,6 40,16 40,36 24,46 8,36 8,16" fill="#d4a017" fillOpacity="0.15"/>
                </svg>
                <Landmark className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-5 text-[#d4a017]" />
              </div>
              <span className="text-[7px] font-bold uppercase tracking-wider text-[#d4a017] text-center leading-tight">Nguồn<br/>Chính Thống</span>
            </div>
          </div>

          {/* Confidence */}
          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/30 mb-2">Độ Tin Cậy</p>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-5 flex-1 items-center gap-[2px]">
              {Array.from({length:30}).map((_,i)=>(
                <div key={i} className={`h-full flex-1 rounded-[1px] ${i < 27 ? 'bg-[#00ff88]' : 'bg-white/[0.06]'}`}
                  style={{boxShadow: i<27 ? '0 0 4px rgba(0,255,136,0.4)' : 'none', animationDelay:`${i*30}ms`}} />
              ))}
            </div>
            <span className="font-mono text-xl font-bold text-white">90%</span>
          </div>

          {/* Reasoning */}
          <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/50 mb-2">Lập Luận Chính</p>
          <p className="text-[12px] leading-relaxed text-white/50 mb-3">
            Thông tin được xác thực dựa trên dữ liệu từ các cơ quan nhà nước và báo chí chính thống.
            Quyết định số <span className="inline-block bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-[11px] px-1.5 py-0.5 rounded font-mono mx-0.5">1234/QĐ-TTg</span> ban hành ngày
            <span className="inline-block bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-[11px] px-1.5 py-0.5 rounded font-mono mx-0.5">15/04/2024</span> bởi
            <span className="inline-block bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-[11px] px-1.5 py-0.5 rounded font-mono mx-0.5">Thủ tướng Chính phủ</span> là căn cứ pháp lý chính thức.
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 text-[10px] font-mono text-white/25">
            <span>Thời gian phân tích: 00:01:42</span>
            <span>10:15:27 <span className="mx-1 text-white/10">|</span> 24/05/2025</span>
          </div>
        </div>

        {/* Evidence Panel */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/30">Evidence Panel</span>
        </div>

        <div className="flex flex-col gap-0">
          {[
            { avatar:"🇻🇳", name:"Cổng TTĐT Chính phủ", url:"www.chinhphu.vn", date:"15/04/2024", match:"98%", quote:'"... Thủ tướng Chính phủ ban hành Quyết định số 1234/QĐ-TTg ngày 15/04/2024 về việc ..."', delay:"0.1s" },
            { avatar:"⭐", name:"Báo Nhân Dân", url:"nhandan.vn", date:"15/04/2024", match:"96%", quote:'"... Quyết định 1234/QĐ-TTg được Thủ tướng Chính phủ ký ban hành ngày 15/04/2024 ..."', delay:"0.2s" },
            { avatar:"TTX", name:"Thông tấn xã Việt Nam", url:"vnanet.vn", date:"15/04/2024", match:"95%", quote:'"... Văn phòng Chính phủ thông báo về Quyết định số 1234/QĐ-TTg ngày 15/04/2024 ..."', delay:"0.3s" },
          ].map((e,i)=>(
            <div key={i} className="stagger-reveal p-3 bg-[#1a1a1a]/60 border-b border-white/[0.06] hover:border-l-2 hover:border-l-[#00ff88]/60 transition-all group" style={{animationDelay:e.delay}}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-full bg-red-900/30 border border-red-500/20 flex items-center justify-center text-sm shrink-0">
                    {e.avatar === "TTX" ? <span className="text-[7px] text-white/60 font-bold">TTX•VN</span> : e.avatar}
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-white/80">{e.name}</p>
                    <p className="text-[9px] text-white/25 font-mono">{e.url} • {e.date}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[8px] text-white/25 uppercase tracking-wider">Độ khớp</span>
                  <span className="text-[#00ff88] font-bold font-mono text-base" style={{textShadow:'0 0 6px rgba(0,255,136,0.3)'}}>{e.match}</span>
                </div>
              </div>
              <p className="text-[10px] text-white/30 font-mono leading-relaxed bg-white/[0.02] rounded p-2 border border-white/[0.03]">{e.quote}</p>
              <div className="flex justify-end mt-1.5">
                <span className="text-white/15 text-xs group-hover:text-[#00ff88]/40 transition-colors cursor-pointer">›</span>
              </div>
            </div>
          ))}
        </div>

        <button className="w-full mt-3 py-2.5 text-[11px] text-[#00ff88]/60 hover:text-[#00ff88] transition-colors text-center font-medium">
          Xem thêm 12 nguồn khác <span className="ml-1">∨</span>
        </button>
      </div>
    </aside>
  );
}

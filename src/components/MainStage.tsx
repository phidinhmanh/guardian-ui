"use client";
import { ShieldCheck, Globe, Users, FileText, Database, Newspaper, Search } from "lucide-react";

export function MainStage() {
  return (
    <div className="flex-1 flex flex-col h-full min-w-0 relative">
      <div className="flex-1 flex flex-col p-5 overflow-hidden">

        {/* Nexus Input */}
        <div className="mb-4 shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-1.5 rounded-full bg-[#ff8c00] blink-dot" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">The Nexus Input</span>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Nhập thông tin, yêu cầu hoặc dán link để Guardian phân tích..."
              className="w-full h-14 bg-[#111]/80 border-2 border-[#ff8c00]/50 rounded-xl px-12 text-sm text-white/80 placeholder:text-white/25 placeholder:italic font-sans nexus-input outline-none transition-all"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[#00ff88]/60" />
            <kbd className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] text-white/30 font-mono">⌘ K</kbd>
          </div>
        </div>

        {/* Live Process Theater */}
        <div className="flex-1 rounded-xl border border-white/[0.06] bg-[#0c0c0c] relative flex flex-col overflow-hidden min-h-0">
          {/* Dot grid background */}
          <div className="absolute inset-0 dot-grid opacity-60 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,255,136,0.04)_0%,transparent_70%)] pointer-events-none" />

          {/* Header */}
          <div className="p-3 flex justify-between items-center shrink-0 z-10">
            <div className="flex items-center gap-2">
              <div className="size-1.5 rounded-full bg-[#00ff88] blink-dot" />
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">Live Process Theater</span>
            </div>
            <div className="flex gap-1 p-1 bg-white/[0.03] rounded-lg">
              <button className="h-7 px-4 text-[9px] font-bold rounded-md bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/30">MIND MAP VIEW</button>
              <button className="h-7 px-4 text-[9px] font-bold rounded-md text-white/40 hover:text-white/60 transition-colors">AGENT STATUS</button>
            </div>
          </div>

          {/* Mind Map Area */}
          <div className="flex-1 relative z-10">
            <svg className="absolute inset-0 w-full h-full" style={{zIndex:1}}>
              {/* Edges from nodes to center */}
              <line x1="22%" y1="25%" x2="50%" y2="50%" stroke="url(#edgeGrad)" strokeWidth="1.5" opacity="0.4" />
              <line x1="78%" y1="25%" x2="50%" y2="50%" stroke="url(#edgeGrad)" strokeWidth="1.5" opacity="0.4" />
              <line x1="15%" y1="55%" x2="50%" y2="50%" stroke="url(#edgeGrad)" strokeWidth="1.5" opacity="0.4" />
              <line x1="22%" y1="80%" x2="50%" y2="50%" stroke="url(#edgeGrad)" strokeWidth="1.5" opacity="0.4" />
              <line x1="50%" y1="85%" x2="50%" y2="50%" stroke="url(#edgeGrad)" strokeWidth="1.5" opacity="0.4" />
              <line x1="78%" y1="75%" x2="50%" y2="50%" stroke="url(#edgeAmber)" strokeWidth="1.5" opacity="0.5" />
              <line x1="85%" y1="50%" x2="50%" y2="50%" stroke="url(#edgeAmber)" strokeWidth="1.5" opacity="0.3" />
              <defs>
                <linearGradient id="edgeGrad"><stop offset="0%" stopColor="#00ff88" stopOpacity="0.6"/><stop offset="100%" stopColor="#00ff88" stopOpacity="0.1"/></linearGradient>
                <linearGradient id="edgeAmber"><stop offset="0%" stopColor="#ff8c00" stopOpacity="0.6"/><stop offset="100%" stopColor="#00ff88" stopOpacity="0.1"/></linearGradient>
              </defs>
              {/* Animated particles */}
              {[{x1:"22%",y1:"25%"},{x1:"78%",y1:"25%"},{x1:"15%",y1:"55%"},{x1:"22%",y1:"80%"},{x1:"50%",y1:"85%"},{x1:"78%",y1:"75%"}].map((p,i)=>(
                <circle key={i} r="2" fill="#00ff88" opacity="0.8">
                  <animate attributeName="cx" values={`${p.x1};50%`} dur={`${2+i*0.3}s`} repeatCount="indefinite"/>
                  <animate attributeName="cy" values={`${p.y1};50%`} dur={`${2+i*0.3}s`} repeatCount="indefinite"/>
                  <animate attributeName="opacity" values="0;1;1;0" dur={`${2+i*0.3}s`} repeatCount="indefinite"/>
                </circle>
              ))}
            </svg>

            {/* Orchestrator Node (Center) */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center">
              <div className="size-16 rounded-full bg-[#00ff88]/10 border-2 border-[#00ff88]/60 flex items-center justify-center orchestrator-pulse">
                <ShieldCheck className="size-8 text-[#00ff88]" />
              </div>
              <span className="mt-2 text-[10px] text-white/50 font-medium">Orchestrator</span>
            </div>

            {/* Satellite Nodes */}
            {[
              { top:"20%", left:"18%", icon:<Globe className="size-5 text-white/60"/>, label:"Web Crawler" },
              { top:"20%", left:"74%", icon:<Users className="size-5 text-white/60"/>, label:"Social Monitor" },
              { top:"50%", left:"10%", icon:<Newspaper className="size-5 text-white/60"/>, label:"News Scanner" },
              { top:"75%", left:"18%", icon:<FileText className="size-5 text-white/60"/>, label:"Doc Analyzer" },
              { top:"80%", left:"46%", icon:<ShieldCheck className="size-5 text-white/60"/>, label:"Fact Checker" },
              { top:"50%", left:"82%", icon:<Database className="size-5 text-white/60"/>, label:"Knowledge Base" },
            ].map((n,i)=>(
              <div key={i} className="absolute z-20 flex flex-col items-center" style={{top:n.top, left:n.left}}>
                <div className="size-10 rounded-full bg-[#111] border border-white/15 flex items-center justify-center hover:border-[#00ff88]/40 transition-colors">
                  {n.icon}
                </div>
                <span className="mt-1.5 text-[9px] text-white/40 whitespace-nowrap">{n.label}</span>
              </div>
            ))}

            {/* Hard-Numeric Node */}
            <div className="absolute top-[68%] left-[72%] z-20 flex flex-col items-center">
              <div className="badge-float text-[9px] text-[#ff8c00] bg-[#ff8c00]/15 border border-[#ff8c00]/30 px-2 py-0.5 rounded mb-1.5">Đang đối soát số...</div>
              <div className="size-14 rounded-full bg-[#ff8c00]/10 border-2 border-[#ff8c00]/60 flex items-center justify-center hard-numeric-glow">
                <span className="text-white font-bold font-mono text-lg">123</span>
              </div>
              <span className="mt-1.5 text-[10px] text-[#ff8c00] font-medium">Hard-Numeric</span>
            </div>
          </div>

          {/* Data Sources Bar */}
          <div className="shrink-0 px-4 py-2.5 flex items-center justify-center gap-4 border-t border-white/[0.04] z-10 bg-[#0a0a0a]/80 backdrop-blur">
            <span className="text-[9px] font-bold text-[#00ff88]/50 uppercase tracking-[0.15em]">Data Sources</span>
            {[
              { emoji:"🇻🇳", label:"Báo Đảng & CP" },
              { emoji:"🏛️", label:"Cổng TTĐT Chính phủ" },
              { emoji:"🗄️", label:"CSDL Nhà nước" },
              { emoji:"🔵", label:"Mạng xã hội" },
              { emoji:"🌐", label:"Nguồn mở" },
            ].map((s,i)=>(
              <div key={i} className="flex items-center gap-1.5 bg-white/[0.03] border border-white/[0.06] rounded-full px-2.5 py-1">
                <span className="text-[11px]">{s.emoji}</span>
                <span className="text-[9px] text-white/50">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Console Overlay */}
        <ConsoleOverlay />
      </div>
    </div>
  );
}

function ConsoleOverlay() {
  const logs = [
    { time:"10:15:23.451", level:"INFO", levelColor:"text-[#5ba3ff]", agent:"Orchestrator", msg:"Nhận yêu cầu phân tích từ người dùng.", msgColor:"text-white/50" },
    { time:"10:15:23.458", level:"INFO", levelColor:"text-[#5ba3ff]", agent:"Web Crawler", msg:"Bắt đầu thu thập dữ liệu từ 156 nguồn...", msgColor:"text-white/50" },
    { time:"10:15:24.102", level:"INFO", levelColor:"text-[#5ba3ff]", agent:"News Scanner", msg:"Đã quét 78 bài viết mới.", msgColor:"text-white/50" },
    { time:"10:15:24.893", level:"INFO", levelColor:"text-[#5ba3ff]", agent:"Hard-Numeric", msg:"Đang đối soát số liệu từ CSDL tài chính...", msgColor:"text-[#ff8c00]/70" },
    { time:"10:15:25.762", level:"SUCCESS", levelColor:"text-[#00ff88] font-bold", agent:"Hard-Numeric", msg:"Đối soát thành công. Độ khớp: 98.7%", msgColor:"text-[#00ff88]" },
    { time:"10:15:26.311", level:"INFO", levelColor:"text-[#5ba3ff]", agent:"Fact Checker", msg:"Kiểm chứng 12 tuyên bố chính.", msgColor:"text-white/50" },
    { time:"10:15:26.998", level:"INFO", levelColor:"text-[#5ba3ff]", agent:"Orchestrator", msg:"Tổng hợp kết quả. Chuẩn bị đưa ra kết luận...", msgColor:"text-white/50" },
  ];
  return (
    <div className="mt-3 shrink-0 bg-[#080808] border border-white/[0.06] rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/[0.04]">
        <div className="flex items-center gap-2">
          <div className="size-1.5 rounded-full bg-[#00ff88] blink-dot" />
          <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/50">Console Overlay</span>
        </div>
        <div className="flex items-center gap-2 text-white/30 text-xs">
          <button className="hover:text-white/60 transition-colors">–</button>
          <button className="hover:text-white/60 transition-colors">✕</button>
        </div>
      </div>
      <div className="px-3 py-2 font-mono text-[10px] leading-relaxed max-h-[140px] overflow-y-auto custom-scrollbar">
        {logs.map((l,i)=>(
          <div key={i} className="flex gap-3 py-0.5">
            <span className="text-white/20 w-[100px] shrink-0">[{l.time}]</span>
            <span className={`w-[60px] shrink-0 ${l.levelColor}`}>{l.level}</span>
            <span className="text-white/60 w-[90px] shrink-0">{l.agent}</span>
            <span className="text-white/30">→</span>
            <span className={l.msgColor}>{l.msg}</span>
          </div>
        ))}
        <div className="flex gap-3 py-0.5">
          <span className="text-white/20 w-[100px] shrink-0">[10:15:27.001]</span>
          <span className="text-[#5ba3ff] w-[60px] shrink-0">INFO</span>
          <span className="text-white/60 w-[90px] shrink-0">System</span>
          <span className="text-white/30">→</span>
          <span className="text-white/50">Awaiting input<span className="cursor-blink ml-0.5 text-[#00ff88]">▌</span></span>
        </div>
      </div>
    </div>
  );
}

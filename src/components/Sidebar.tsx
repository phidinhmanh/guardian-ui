"use client";
import { ShieldCheck, FileText, Wifi, Bot, Clock, Menu } from "lucide-react";

export function Sidebar() {
  return (
    <aside className="w-[220px] shrink-0 flex flex-col h-full bg-[#0e0e0e] border-r border-white/[0.06]">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div className="relative shield-glow">
            <div className="size-10 rounded-lg bg-[#00ff88]/10 border border-[#00ff88]/40 flex items-center justify-center">
              <ShieldCheck className="size-6 text-[#00ff88]" />
            </div>
          </div>
          <div>
            <h1 className="font-bold text-white text-[15px] tracking-[0.15em]">GUARDIAN</h1>
            <span className="text-[8px] text-[#00ff88]/60 tracking-[0.2em] uppercase">Digital Command Center</span>
          </div>
        </div>
        <Menu className="size-4 text-white/30 cursor-pointer hover:text-white/60 transition-colors" />
      </div>

      {/* System Health */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="size-1.5 rounded-full bg-[#00ff88] blink-dot" />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#00ff88]/70">System Health</span>
        </div>

        {/* Health Ring */}
        <div className="relative flex items-center justify-center mx-auto w-[130px] h-[130px] mb-3">
          {/* Outer rotating ring */}
          <svg className="absolute inset-0 w-full h-full ring-rotate" viewBox="0 0 130 130">
            <circle cx="65" cy="65" r="60" fill="none" stroke="#00ff88" strokeWidth="1.5" strokeDasharray="8 6" opacity="0.3" />
          </svg>
          {/* Inner ring */}
          <div className="absolute inset-2 rounded-full border-[3px] border-[#00ff88]/60 ring-pulse" />
          {/* Center content */}
          <div className="absolute inset-5 rounded-full bg-[#0a0a0a] border border-[#00ff88]/20 flex flex-col items-center justify-center">
            <ShieldCheck className="size-5 text-[#00ff88] mb-1" />
            <span className="text-[#00ff88] font-bold text-[13px] tracking-wide" style={{textShadow:'0 0 12px rgba(0,255,136,0.6)'}}>AN TOÀN</span>
            <span className="text-[8px] text-white/40 text-center leading-tight mt-0.5">Tình trạng hệ thống<br/>Ổn định</span>
          </div>
        </div>

        {/* EKG Line */}
        <div className="overflow-hidden h-5 mb-6">
          <div className="ekg-scroll flex w-[400%]">
            <svg viewBox="0 0 200 20" className="w-1/2 h-5 stroke-[#00ff88]/40 fill-none" preserveAspectRatio="none">
              <path d="M0,10 L30,10 L35,2 L40,18 L45,10 L70,10 L75,4 L80,16 L85,10 L100,10 L130,10 L135,2 L140,18 L145,10 L170,10 L175,4 L180,16 L185,10 L200,10" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
            <svg viewBox="0 0 200 20" className="w-1/2 h-5 stroke-[#00ff88]/40 fill-none" preserveAspectRatio="none">
              <path d="M0,10 L30,10 L35,2 L40,18 L45,10 L70,10 L75,4 L80,16 L85,10 L100,10 L130,10 L135,2 L140,18 L145,10 L170,10 L175,4 L180,16 L185,10 L200,10" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="mb-4">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/30 mb-3 block">Quick Metrics</span>
          <div className="flex flex-col">
            {[
              { icon: <FileText className="size-4 text-white/30" />, label: "Tổng số case\nđã xử lý", value: "1,248", unit: "Cases" },
              { icon: <Wifi className="size-4 text-white/30" />, label: "Nguồn tin\nđang kết nối", value: "156", unit: "Sources" },
              { icon: <Bot className="size-4 text-white/30" />, label: "Agent\nđang hoạt động", value: "8 / 8", unit: "Online" },
              { icon: <Clock className="size-4 text-white/30" />, label: "Thời gian hoạt động\n(Uptime)", value: "99.98", unit: "%" },
            ].map((m, i) => (
              <div key={i} className={`flex items-center justify-between py-3 ${i > 0 ? 'border-t border-white/[0.06]' : ''}`}>
                <div className="flex items-center gap-2.5">
                  {m.icon}
                  <span className="text-[11px] text-white/50 leading-tight whitespace-pre-line">{m.label}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-[20px] font-bold text-[#00ff88]" style={{textShadow:'0 0 8px rgba(0,255,136,0.3)'}}>{m.value}</span>
                  <span className="text-[9px] text-white/25">{m.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2 text-[10px] font-mono text-white/40">
          <div className="size-1.5 rounded-full bg-[#00ff88] shadow-[0_0_6px_#00ff88]" />
          <span>GUARDIAN v2.5.1</span>
        </div>
        <p className="text-[9px] text-white/20 mt-1">© 2025 Guardian AI Lab</p>
      </div>
    </aside>
  );
}

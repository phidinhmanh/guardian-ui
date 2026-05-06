"use client";
import { useCallback, useState, useRef, type MouseEvent as ReactMouseEvent } from "react";
import { ShieldCheck, Globe, Users, FileText, Database, Newspaper, X } from "lucide-react";
import { useGuardian, useGuardianDispatch, NODE_INFO } from "@/stores/GuardianStore";

const NODES = [
  { id: "web-crawler", top: "20%", left: "18%", icon: Globe, label: "Web Crawler" },
  { id: "social-monitor", top: "20%", left: "74%", icon: Users, label: "Social Monitor" },
  { id: "news-scanner", top: "50%", left: "10%", icon: Newspaper, label: "News Scanner" },
  { id: "doc-analyzer", top: "75%", left: "18%", icon: FileText, label: "Doc Analyzer" },
  { id: "fact-checker", top: "80%", left: "46%", icon: ShieldCheck, label: "Fact Checker" },
  { id: "knowledge-base", top: "50%", left: "82%", icon: Database, label: "Knowledge Base" },
];

const EDGES = [
  { x1: "22%", y1: "25%", nodeId: "web-crawler" },
  { x1: "78%", y1: "25%", nodeId: "social-monitor" },
  { x1: "15%", y1: "55%", nodeId: "news-scanner" },
  { x1: "22%", y1: "80%", nodeId: "doc-analyzer" },
  { x1: "50%", y1: "85%", nodeId: "fact-checker" },
  { x1: "85%", y1: "50%", nodeId: "knowledge-base" },
];

export function MindMap() {
  const { hoveredNode, selectedNode, activeNodes, zoom, panX, panY, viewMode, showRipple } = useGuardian();
  const dispatch = useGuardianDispatch();
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  /* Pan via drag */
  const onMouseDown = useCallback((e: ReactMouseEvent) => {
    if ((e.target as HTMLElement).closest("[data-node]")) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX, panY };
  }, [panX, panY]);

  const onMouseMove = useCallback((e: ReactMouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    dispatch({ type: "SET_PAN", payload: { x: dragStart.current.panX + dx, y: dragStart.current.panY + dy } });
  }, [isDragging, dispatch]);

  const onMouseUp = useCallback(() => setIsDragging(false), []);

  /* Zoom */
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    dispatch({ type: "SET_ZOOM", payload: zoom + delta });
  }, [zoom, dispatch]);

  /* Background click: deselect + ripple */
  const onBgClick = useCallback((e: ReactMouseEvent) => {
    if ((e.target as HTMLElement).closest("[data-node]")) return;
    dispatch({ type: "SET_SELECTED_NODE", payload: null });
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      dispatch({ type: "SHOW_RIPPLE", payload: { x: e.clientX - rect.left, y: e.clientY - rect.top } });
      setTimeout(() => dispatch({ type: "SHOW_RIPPLE", payload: null }), 800);
    }
  }, [dispatch]);

  const isNodeDimmed = (nodeId: string) => hoveredNode && hoveredNode !== nodeId && hoveredNode !== "orchestrator";

  if (viewMode === "agentstatus") {
    return <AgentStatusView />;
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 relative z-10"
      style={{ cursor: isDragging ? "grabbing" : selectedNode ? "default" : "crosshair" }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onWheel={onWheel}
      onClick={onBgClick}
    >
      <div
        style={{
          transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
          transition: isDragging ? "none" : "transform 200ms cubic-bezier(0.4,0,0.2,1)",
          transformOrigin: "center center",
          width: "100%",
          height: "100%",
          position: "absolute",
          inset: 0,
        }}
      >
        {/* SVG edges + particles */}
        <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
          <defs>
            <linearGradient id="edgeGrad"><stop offset="0%" stopColor="#00ff88" stopOpacity="0.6" /><stop offset="100%" stopColor="#00ff88" stopOpacity="0.1" /></linearGradient>
            <linearGradient id="edgeAmber"><stop offset="0%" stopColor="#ff8c00" stopOpacity="0.6" /><stop offset="100%" stopColor="#00ff88" stopOpacity="0.1" /></linearGradient>
            <linearGradient id="edgeActive"><stop offset="0%" stopColor="#00ff88" stopOpacity="1" /><stop offset="100%" stopColor="#00ff88" stopOpacity="0.4" /></linearGradient>
          </defs>
          {EDGES.map((edge, i) => {
            const isHovered = hoveredNode === edge.nodeId;
            const isActive = activeNodes.includes(edge.nodeId);
            return (
              <line
                key={i}
                x1={edge.x1} y1={edge.y1} x2="50%" y2="50%"
                stroke={isHovered || isActive ? "url(#edgeActive)" : edge.nodeId === "knowledge-base" ? "url(#edgeAmber)" : "url(#edgeGrad)"}
                strokeWidth={isHovered ? 3 : isActive ? 2.5 : 1.5}
                opacity={isNodeDimmed(edge.nodeId) ? 0.15 : isHovered ? 0.9 : 0.4}
                style={{ transition: "all 200ms ease-out" }}
              />
            );
          })}
          {/* Animated particles */}
          {EDGES.map((p, i) => (
            <circle key={`p-${i}`} r={activeNodes.includes(p.nodeId) ? 3 : 2} fill={activeNodes.includes(p.nodeId) ? "#00ff88" : "#00ff88"} opacity="0.8">
              <animate attributeName="cx" values={`${p.x1};50%`} dur={`${activeNodes.includes(p.nodeId) ? 1 : 2 + i * 0.3}s`} repeatCount="indefinite" />
              <animate attributeName="cy" values={`${p.y1};50%`} dur={`${activeNodes.includes(p.nodeId) ? 1 : 2 + i * 0.3}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;1;0" dur={`${activeNodes.includes(p.nodeId) ? 1 : 2 + i * 0.3}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </svg>

        {/* Orchestrator Node */}
        <div
          data-node="orchestrator"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center cursor-pointer"
          onMouseEnter={() => dispatch({ type: "SET_HOVERED_NODE", payload: "orchestrator" })}
          onMouseLeave={() => dispatch({ type: "SET_HOVERED_NODE", payload: null })}
          onClick={(e) => { e.stopPropagation(); dispatch({ type: "SET_SELECTED_NODE", payload: selectedNode === "orchestrator" ? null : "orchestrator" }); }}
        >
          <div className="relative">
            {selectedNode === "orchestrator" && <div className="node-active-ring" />}
            <div className={`size-16 rounded-full bg-[#00ff88]/10 border-2 border-[#00ff88]/60 flex items-center justify-center orchestrator-pulse transition-transform duration-200 ${hoveredNode === "orchestrator" ? "scale-115" : ""}`}>
              <ShieldCheck className="size-8 text-[#00ff88]" />
            </div>
          </div>
          <span className="mt-2 text-[10px] text-white/50 font-medium" style={{ opacity: zoom < 0.7 ? 0 : 1, transition: "opacity 300ms" }}>Orchestrator</span>
        </div>

        {/* Satellite Nodes */}
        {NODES.map((n) => {
          const Icon = n.icon;
          const isHovered = hoveredNode === n.id;
          const isSelected = selectedNode === n.id;
          const isLit = activeNodes.includes(n.id);
          const dimmed = isNodeDimmed(n.id);
          const info = NODE_INFO[n.id];

          return (
            <div
              key={n.id}
              data-node={n.id}
              className="absolute z-20 flex flex-col items-center cursor-pointer"
              style={{ top: n.top, left: n.left, opacity: dimmed ? 0.4 : 1, transition: "opacity 200ms, transform 200ms", transform: isHovered ? "scale(1.15)" : "scale(1)" }}
              onMouseEnter={() => dispatch({ type: "SET_HOVERED_NODE", payload: n.id })}
              onMouseLeave={() => dispatch({ type: "SET_HOVERED_NODE", payload: null })}
              onClick={(e) => { e.stopPropagation(); dispatch({ type: "SET_SELECTED_NODE", payload: isSelected ? null : n.id }); }}
            >
              <div className="relative">
                {isSelected && <div className="node-active-ring" />}
                <div className={`size-10 rounded-full bg-[#111] border flex items-center justify-center transition-all duration-200 ${isLit ? "node-lit" : ""} ${isHovered ? "border-[#00ff88]/60 shadow-[0_0_20px_rgba(0,255,136,0.5)]" : "border-white/15"}`}>
                  <Icon className={`size-5 transition-colors duration-200 ${isHovered || isLit ? "text-[#00ff88]" : "text-white/60"}`} />
                </div>
              </div>
              <span className="mt-1.5 text-[9px] text-white/40 whitespace-nowrap" style={{ opacity: zoom < 0.7 ? 0 : 1, transition: "opacity 300ms" }}>{n.label}</span>

              {/* Tooltip */}
              {isHovered && (
                <div className="guardian-tooltip" style={{ bottom: "calc(100% + 12px)", left: "50%", transform: "translateX(-50%)" }}>
                  <p className="font-bold text-white/90 text-[11px] mb-1">{info?.label}</p>
                  <p className="text-white/50">Trạng thái: <span className={info?.status === "active" ? "text-[#00ff88]" : info?.status === "busy" ? "text-[#ff8c00]" : "text-white/30"}>{info?.status === "active" ? "● Active" : info?.status === "busy" ? "● Busy" : "○ Idle"}</span></p>
                  <p className="text-white/50">Tasks: <span className="text-white/80">{info?.tasks}</span></p>
                </div>
              )}
            </div>
          );
        })}

        {/* Hard-Numeric Node */}
        <HardNumericNode />

        {/* Ripple effect on bg click */}
        {showRipple && (
          <div className="ripple-effect" style={{ left: showRipple.x, top: showRipple.y }} />
        )}
      </div>

      {/* Node detail panel (slide-in) */}
      {selectedNode && selectedNode !== "orchestrator" && (
        <NodeDetailPanel nodeId={selectedNode} onClose={() => dispatch({ type: "SET_SELECTED_NODE", payload: null })} />
      )}
    </div>
  );
}

/* ─── Hard-Numeric special node ─── */
function HardNumericNode() {
  const { hoveredNode, selectedNode, activeNodes } = useGuardian();
  const dispatch = useGuardianDispatch();
  const isHovered = hoveredNode === "hard-numeric";
  const isSelected = selectedNode === "hard-numeric";
  const isLit = activeNodes.includes("hard-numeric");
  const dimmed = hoveredNode && hoveredNode !== "hard-numeric" && hoveredNode !== "orchestrator";

  return (
    <div
      data-node="hard-numeric"
      className="absolute top-[68%] left-[72%] z-20 flex flex-col items-center cursor-pointer"
      style={{ opacity: dimmed ? 0.4 : 1, transition: "opacity 200ms, transform 200ms", transform: isHovered ? "scale(1.15)" : "scale(1)" }}
      onMouseEnter={() => dispatch({ type: "SET_HOVERED_NODE", payload: "hard-numeric" })}
      onMouseLeave={() => dispatch({ type: "SET_HOVERED_NODE", payload: null })}
      onClick={(e) => { e.stopPropagation(); dispatch({ type: "SET_SELECTED_NODE", payload: isSelected ? null : "hard-numeric" }); }}
    >
      <div className={`badge-float text-[9px] text-[#ff8c00] bg-[#ff8c00]/15 border border-[#ff8c00]/30 px-2 py-0.5 rounded mb-1.5 transition-all ${isHovered ? "animate-pulse" : ""}`}>Đang đối soát số...</div>
      <div className="relative">
        {isSelected && <div className="node-active-ring" style={{ borderColor: "#ff8c00" }} />}
        <div className={`size-14 rounded-full bg-[#ff8c00]/10 border-2 border-[#ff8c00]/60 flex items-center justify-center hard-numeric-glow transition-all duration-200 ${isHovered ? "shadow-[0_0_40px_rgba(255,140,0,0.8)]" : ""}`}>
          <span className="text-white font-bold font-mono text-lg">123</span>
        </div>
      </div>
      <span className="mt-1.5 text-[10px] text-[#ff8c00] font-medium">Hard-Numeric</span>

      {isHovered && (
        <div className="guardian-tooltip" style={{ bottom: "calc(100% + 48px)", left: "50%", transform: "translateX(-50%)", borderColor: "rgba(255,140,0,0.3)" }}>
          <p className="font-bold text-[#ff8c00] text-[11px] mb-1">Hard-Numeric Engine</p>
          <p className="text-white/50">CSDL: <span className="text-[#ff8c00]">Tài chính Chính phủ</span></p>
          <p className="text-white/50">Tiến độ: <span className="text-white/80">87%</span></p>
          <p className="text-white/50">Đang đối soát: <span className="text-white/80">3 số liệu</span></p>
        </div>
      )}
    </div>
  );
}

/* ─── Node detail slide-in panel ─── */
function NodeDetailPanel({ nodeId, onClose }: { nodeId: string; onClose: () => void }) {
  const info = NODE_INFO[nodeId];
  if (!info) return null;

  return (
    <div className="absolute right-0 top-0 h-full w-[280px] bg-[#0e0e0e]/95 backdrop-blur-md border-l border-white/[0.06] z-50 slide-in-right flex flex-col" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
        <h3 className="text-sm font-bold text-white">{info.label}</h3>
        <button onClick={onClose} className="size-6 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"><X className="size-3 text-white/50" /></button>
      </div>
      <div className="flex-1 p-4 overflow-y-auto custom-scrollbar text-[11px]">
        <p className="text-white/50 mb-4">{info.description}</p>
        <div className="space-y-3">
          <div className="flex justify-between"><span className="text-white/40">Trạng thái</span><span className={info.status === "active" ? "text-[#00ff88]" : info.status === "busy" ? "text-[#ff8c00]" : "text-white/30"}>{info.status}</span></div>
          <div className="flex justify-between"><span className="text-white/40">Tasks</span><span className="text-white/80 font-mono">{info.tasks}</span></div>
          <div className="flex justify-between"><span className="text-white/40">Requests</span><span className="text-white/80 font-mono">{info.requests.toLocaleString()}</span></div>
          <div className="flex justify-between"><span className="text-white/40">Tốc độ</span><span className="text-white/80 font-mono">{info.speed}</span></div>
          <div className="flex justify-between"><span className="text-white/40">Độ chính xác</span><span className="text-[#00ff88] font-mono">{info.accuracy}</span></div>
        </div>
        <div className="mt-4 p-3 bg-white/[0.02] rounded-lg border border-white/[0.06]">
          <p className="text-[9px] uppercase tracking-wider text-white/30 mb-2">Real-time Tasks</p>
          {Array.from({ length: info.tasks }, (_, i) => (
            <div key={i} className="flex items-center gap-2 py-1 text-[10px]">
              <div className="size-1.5 rounded-full bg-[#00ff88] blink-dot" />
              <span className="text-white/50">Task #{i + 1} — đang xử lý</span>
            </div>
          )).slice(0, 5)}
          {info.tasks > 5 && <p className="text-white/20 text-[9px] mt-1">+{info.tasks - 5} tasks khác...</p>}
        </div>
      </div>
    </div>
  );
}

/* ─── Agent Status grid view ─── */
function AgentStatusView() {
  const allNodes = [...Object.values(NODE_INFO)];

  return (
    <div className="flex-1 z-10 p-4 overflow-y-auto custom-scrollbar" style={{ animation: "staggerReveal 0.3s ease-out forwards" }}>
      <div className="grid grid-cols-2 gap-3">
        {allNodes.map((agent) => (
          <div key={agent.id} className="bg-[#111] border border-white/[0.06] rounded-lg p-3 hover:border-[#00ff88]/20 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-semibold text-white/80">{agent.label}</span>
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${agent.status === "active" ? "bg-[#00ff88]/15 text-[#00ff88]" : agent.status === "busy" ? "bg-[#ff8c00]/15 text-[#ff8c00]" : "bg-white/5 text-white/30"}`}>
                {agent.status}
              </span>
            </div>
            <p className="text-[10px] text-white/40 mb-2">{agent.description}</p>
            <div className="flex gap-4 text-[9px] text-white/30">
              <span>Tasks: <span className="text-white/60 font-mono">{agent.tasks}</span></span>
              <span>Accuracy: <span className="text-[#00ff88] font-mono">{agent.accuracy}</span></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

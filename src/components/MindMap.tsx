"use client";
import { useCallback, useEffect, useState, useRef, type MouseEvent as ReactMouseEvent } from "react";
import { X } from "lucide-react";
import { useGuardian, useGuardianDispatch, NODE_INFO, type NodeInfo } from "@/stores/GuardianStore";
import { TooltipPortal } from "./TooltipPortal";

const BACKEND_TO_FRONTEND_NODE_ID: Record<string, string> = {
  orchestrator: "orchestrator",
  "claim-extractor": "news-scanner",
  "evidence-retriever": "web-crawler",
  verifier: "fact-checker",
  explainer: "doc-analyzer",
};

function mergeNodeInfo(agentStatuses: ReturnType<typeof useGuardian>["agentStatuses"]) {
  const merged = { ...NODE_INFO };
  for (const [backendId, status] of Object.entries(agentStatuses)) {
    const targetId = BACKEND_TO_FRONTEND_NODE_ID[backendId];
    if (!targetId || !merged[targetId]) continue;
    merged[targetId] = {
      ...merged[targetId],
      status: status.status,
      tasks: status.tasks ?? merged[targetId].tasks,
      label: status.label || merged[targetId].label,
    };
  }
  return merged;
}

function useAgentStatusSync() {
  const dispatch = useGuardianDispatch();

  useEffect(() => {
    let active = true;

    const syncStatus = async () => {
      try {
        const { agentService } = await import("@/services/agentAdapter");
        const status = await agentService.getStatus();
        if (!active) return;

        const merged = { ...NODE_INFO };
        for (const [backendId, info] of Object.entries(status.agents)) {
          const targetId = BACKEND_TO_FRONTEND_NODE_ID[backendId] || backendId;
          if (!targetId || !merged[targetId]) continue;
          merged[targetId] = {
            ...merged[targetId],
            status: info.status,
            tasks: info.tasks ?? merged[targetId].tasks,
            label: info.label || merged[targetId].label,
          };
        }
        dispatch({ type: "SET_AGENT_STATUSES", payload: merged });
      } catch {
        // Silently ignore polling errors
      }
    };

    syncStatus();
    const timer = setInterval(syncStatus, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [dispatch]);
}

const NODES = [
  { id: "web-crawler", label: "Web Crawler", top: "15%", left: "25%", image: "agent-web-crawler.png" },
  { id: "social-monitor", label: "Social Monitor", top: "12%", left: "55%", image: "agent-social-monitor.png" },
  { id: "news-scanner", label: "News Scanner", top: "35%", left: "15%", image: "agent-news-scanner.png" },
  { id: "doc-analyzer", label: "Doc Analyzer", top: "32%", left: "80%", image: "agent-doc-analyzer.png" },
  { id: "fact-checker", label: "Fact Checker", top: "65%", left: "12%", image: "agent-fact-checker.png" },
  { id: "knowledge-base", label: "Knowledge Base", top: "82%", left: "42%", image: "agent-knowledge-base.png" },
];

const EDGES = [
  { nodeId: "web-crawler", x1: "25%", y1: "15%" },
  { nodeId: "social-monitor", x1: "55%", y1: "12%" },
  { nodeId: "news-scanner", x1: "15%", y1: "35%" },
  { nodeId: "doc-analyzer", x1: "80%", y1: "32%" },
  { nodeId: "fact-checker", x1: "12%", y1: "65%" },
  { nodeId: "knowledge-base", x1: "42%", y1: "82%" },
  { nodeId: "hard-numeric", x1: "72%", y1: "68%" },
];

function getNodeBorderClass(status?: string) {
  if (status === "busy") return "border-[#ff8c00]/60 shadow-[0_0_20px_rgba(255,140,0,0.35)]";
  if (status === "error") return "border-red-400/60 shadow-[0_0_20px_rgba(248,113,113,0.35)]";
  return "border-[#00ff88]/60 shadow-[0_0_20px_rgba(0,255,136,0.5)]";
}

export function MindMap() {
  const { hoveredNode, selectedNode, activeNodes, zoom, panX, panY, viewMode, showRipple, agentStatuses } = useGuardian();
  useAgentStatusSync();
  const nodeInfoMap = mergeNodeInfo(agentStatuses);
  const orchestratorInfo = agentStatuses["orchestrator"];

  const dispatch = useGuardianDispatch();
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [anchors, setAnchors] = useState<Record<string, HTMLElement>>({});

  const setAnchor = useCallback((id: string, el: HTMLElement | null) => {
    if (el) {
      setAnchors(prev => ({ ...prev, [id]: el }));
    }
  }, []);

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

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    dispatch({ type: "SET_ZOOM", payload: zoom + delta });
  }, [zoom, dispatch]);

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
    return <AgentStatusView nodeInfoMap={nodeInfoMap} />;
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
        <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
          <defs>
            <linearGradient id="edgeGrad"><stop offset="0%" stopColor="#00ff88" stopOpacity="0.6" /><stop offset="100%" stopColor="#00ff88" stopOpacity="0.1" /></linearGradient>
            <linearGradient id="edgeAmber"><stop offset="0%" stopColor="#ff8c00" stopOpacity="0.6" /><stop offset="100%" stopColor="#00ff88" stopOpacity="0.1" /></linearGradient>
            <linearGradient id="edgeActive"><stop offset="0%" stopColor="#00ff88" stopOpacity="1" /><stop offset="100%" stopColor="#00ff88" stopOpacity="0.4" /></linearGradient>
          </defs>
          {EDGES.map((edge, i) => {
            const isHovered = hoveredNode === edge.nodeId;
            const isActive = activeNodes.includes(edge.nodeId) || nodeInfoMap[edge.nodeId]?.status === "busy" || nodeInfoMap[edge.nodeId]?.status === "active";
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
          {EDGES.map((p, i) => {
             const isActive = activeNodes.includes(p.nodeId) || nodeInfoMap[p.nodeId]?.status === "busy" || nodeInfoMap[p.nodeId]?.status === "active";
             return (
              <circle key={`p-${i}`} r={isActive ? 3 : 2} fill="#00ff88" opacity="0.8">
                <animate attributeName="cx" values={`${p.x1};50%`} dur={`${isActive ? 1 : 2 + i * 0.3}s`} repeatCount="indefinite" />
                <animate attributeName="cy" values={`${p.y1};50%`} dur={`${isActive ? 1 : 2 + i * 0.3}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;1;1;0" dur={`${isActive ? 1 : 2 + i * 0.3}s`} repeatCount="indefinite" />
              </circle>
            );
          })}
        </svg>

        <div
          data-node="orchestrator"
          className="absolute top-1/2 left-1/2 z-20 flex flex-col items-center cursor-pointer"
          onMouseEnter={() => dispatch({ type: "SET_HOVERED_NODE", payload: "orchestrator" })}
          onMouseLeave={() => dispatch({ type: "SET_HOVERED_NODE", payload: null })}
          onClick={(e) => { e.stopPropagation(); dispatch({ type: "SET_SELECTED_NODE", payload: selectedNode === "orchestrator" ? null : "orchestrator" }); }}
        >
          <div className="relative -translate-x-1/2 -translate-y-1/2">
            {selectedNode === "orchestrator" && <div className="node-active-ring" />}
            <div className={`size-16 rounded-full bg-[#00ff88]/10 border-2 ${getNodeBorderClass(orchestratorInfo?.status)} flex items-center justify-center orchestrator-pulse transition-transform duration-200 ${hoveredNode === "orchestrator" ? "scale-115" : ""}`}>
              <img src="/assets/icons/agent-orchestrator-core.png" alt="Orchestrator" className="size-10 object-contain" />
            </div>
            <span className="absolute top-full left-1/2 -translate-x-1/2 mt-2 text-[10px] text-white/50 font-medium whitespace-nowrap" style={{ opacity: zoom < 0.7 ? 0 : 1, transition: "opacity 300ms" }}>Orchestrator</span>
          </div>
        </div>

        {NODES.map((n) => {
          const isHovered = hoveredNode === n.id;
          const isSelected = selectedNode === n.id;
          const info = nodeInfoMap[n.id];
          const isLit = activeNodes.includes(n.id) || info?.status === "active" || info?.status === "busy";
          const dimmed = isNodeDimmed(n.id);

          return (
            <div
              key={n.id}
              data-node={n.id}
              ref={(el) => setAnchor(n.id, el)}
              className="absolute z-20 flex flex-col items-center cursor-pointer"
              style={{ top: n.top, left: n.left, opacity: dimmed ? 0.4 : 1, transition: "opacity 200ms, transform 200ms", transform: isHovered ? "scale(1.15)" : "scale(1)" }}
              onMouseEnter={() => dispatch({ type: "SET_HOVERED_NODE", payload: n.id })}
              onMouseLeave={() => dispatch({ type: "SET_HOVERED_NODE", payload: null })}
              onClick={(e) => { e.stopPropagation(); dispatch({ type: "SET_SELECTED_NODE", payload: isSelected ? null : n.id }); }}
            >
              <div className="relative -translate-x-1/2 -translate-y-1/2">
                {isSelected && <div className="node-active-ring" />}
                <div className={`size-10 rounded-full bg-[#111] border flex items-center justify-center transition-all duration-200 ${isLit ? "node-lit" : ""} ${isHovered ? "border-[#00ff88]/60 shadow-[0_0_20px_rgba(0,255,136,0.5)]" : "border-white/15"}`}>
                  <img src={`/assets/icons/${n.image}`} alt={n.label} className={`size-6 object-contain transition-all duration-200 ${isHovered || isLit ? "opacity-100" : "opacity-40"}`} />
                </div>
                <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 text-[9px] text-white/40 whitespace-nowrap" style={{ opacity: zoom < 0.7 ? 0 : 1, transition: "opacity 300ms" }}>{n.label}</span>
              </div>

              <TooltipPortal
                visible={isHovered}
                anchorRef={{ current: anchors[n.id] || null }}
                style={{ zIndex: 9999, minWidth: 140 }}
                content={
                  <>
                    <p className="font-bold text-white/90 text-[11px] mb-1">{info?.label}</p>
                    <p className="text-white/50">Trạng thái: <span className={info?.status === "active" ? "text-[#00ff88]" : info?.status === "busy" ? "text-[#ff8c00]" : "text-white/30"}>{info?.status === "active" ? "● Active" : info?.status === "busy" ? "● Busy" : "○ Idle"}</span></p>
                    <p className="text-white/50">Tasks: <span className="text-white/80">{info?.tasks}</span></p>
                  </>
                }
              />
            </div>
          );
        })}

        <HardNumericNode info={nodeInfoMap["hard-numeric"]} />

        {showRipple && (
          <div className="ripple-effect" style={{ left: showRipple.x, top: showRipple.y }} />
        )}
      </div>

      {selectedNode && selectedNode !== "orchestrator" && (
        <NodeDetailPanel node={nodeInfoMap[selectedNode]} onClose={() => dispatch({ type: "SET_SELECTED_NODE", payload: null })} />
      )}
    </div>
  );
}

function HardNumericNode({ info }: { info: NodeInfo | undefined }) {
  const { hoveredNode, selectedNode, activeNodes } = useGuardian();
  const dispatch = useGuardianDispatch();
  const isHovered = hoveredNode === "hard-numeric";
  const isSelected = selectedNode === "hard-numeric";
  const isLit = activeNodes.includes("hard-numeric") || info?.status === "busy" || info?.status === "active";
  const dimmed = !!(hoveredNode && hoveredNode !== "hard-numeric" && hoveredNode !== "orchestrator");

  return (
    <div
      data-node="hard-numeric"
      className="absolute top-[68%] left-[72%] z-20 flex flex-col items-center cursor-pointer"
      style={{ opacity: dimmed ? 0.4 : 1, transition: "opacity 200ms, transform 200ms", transform: isHovered ? "scale(1.15)" : "scale(1)" }}
      onMouseEnter={() => dispatch({ type: "SET_HOVERED_NODE", payload: "hard-numeric" })}
      onMouseLeave={() => dispatch({ type: "SET_HOVERED_NODE", payload: null })}
      onClick={(e) => { e.stopPropagation(); dispatch({ type: "SET_SELECTED_NODE", payload: isSelected ? null : "hard-numeric" }); }}
    >
      <div className="relative -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
        <div className={`badge-float text-[9px] text-[#ff8c00] bg-[#ff8c00]/15 border border-[#ff8c00]/30 px-2 py-0.5 rounded mb-1.5 transition-all ${info?.status === "busy" ? "animate-pulse" : ""}`}>
          {info?.status === "busy" ? "Đang đối soát số..." : "Hard-Numeric Engine"}
        </div>
        <div className="relative">
          {isSelected && <div className="node-active-ring" style={{ borderColor: "#ff8c00" }} />}
          <div className={`size-14 rounded-full bg-[#ff8c00]/10 border-2 border-[#ff8c00]/60 flex items-center justify-center hard-numeric-glow transition-all duration-200 ${isHovered || isLit ? "shadow-[0_0_40px_rgba(255,140,0,0.8)]" : ""}`}>
            <span className="text-white font-bold font-mono text-lg">123</span>
          </div>
        </div>
        <span className="mt-1.5 text-[10px] text-[#ff8c00] font-medium whitespace-nowrap">Hard-Numeric</span>
      </div>

      <TooltipPortal
        visible={isHovered}
        className="guardian-tooltip"
        style={{ zIndex: 9999, borderColor: "rgba(255,140,0,0.3)" }}
        content={
          <>
            <p className="font-bold text-[#ff8c00] text-[11px] mb-1">Hard-Numeric Engine</p>
            <p className="text-white/50">Trạng thái: <span className={info?.status === "active" ? "text-[#00ff88]" : info?.status === "busy" ? "text-[#ff8c00]" : "text-white/30"}>{info?.status || "Idle"}</span></p>
            <p className="text-white/50">Tasks: <span className="text-white/80">{info?.tasks || 0}</span></p>
          </>
        }
      />
    </div>
  );
}

function NodeDetailPanel({ node, onClose }: { node: NodeInfo | undefined; onClose: () => void }) {
  if (!node) return null;

  return (
    <div className="absolute right-0 top-0 h-full w-[280px] bg-[#0e0e0e]/95 backdrop-blur-md border-l border-white/[0.06] z-50 slide-in-right flex flex-col" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
        <h3 className="text-sm font-bold text-white">{node.label}</h3>
        <button onClick={onClose} className="size-6 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"><X className="size-3 text-white/50" /></button>
      </div>
      <div className="flex-1 p-4 overflow-y-auto custom-scrollbar text-[11px]">
        <p className="text-white/50 mb-4">{node.description}</p>
        <div className="space-y-3">
          <div className="flex justify-between"><span className="text-white/40">Trạng thái</span><span className={node.status === "active" ? "text-[#00ff88]" : node.status === "busy" ? "text-[#ff8c00]" : "text-white/30"}>{node.status}</span></div>
          <div className="flex justify-between"><span className="text-white/40">Tasks</span><span className="text-white/80 font-mono">{node.tasks}</span></div>
          <div className="flex justify-between"><span className="text-white/40">Requests</span><span className="text-white/80 font-mono">{node.requests.toLocaleString()}</span></div>
          <div className="flex justify-between"><span className="text-white/40">Tốc độ</span><span className="text-white/80 font-mono">{node.speed}</span></div>
          <div className="flex justify-between"><span className="text-white/40">Độ chính xác</span><span className="text-[#00ff88] font-mono">{node.accuracy}</span></div>
        </div>
        <div className="mt-4 p-3 bg-white/[0.02] rounded-lg border border-white/[0.06]">
          <p className="text-[9px] uppercase tracking-wider text-white/30 mb-2">Real-time Tasks</p>
          {Array.from({ length: node.tasks }, (_, i) => (
            <div key={i} className="flex items-center gap-2 py-1 text-[10px]">
              <div className="size-1.5 rounded-full bg-[#00ff88] blink-dot" />
              <span className="text-white/50">Task #{i + 1} — đang xử lý</span>
            </div>
          )).slice(0, 5)}
          {node.tasks > 5 && <p className="text-white/20 text-[9px] mt-1">+{node.tasks - 5} tasks khác...</p>}
        </div>
      </div>
    </div>
  );
}

function AgentStatusView({ nodeInfoMap }: { nodeInfoMap: Record<string, NodeInfo> }) {
  const allNodes = Object.values(nodeInfoMap);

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

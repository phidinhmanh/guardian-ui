"use client";
import React, { createContext, useContext, useReducer, useCallback, type Dispatch, type ReactNode } from "react";
import type { AgentResponse } from "@/types/agent";

/* ─── Types ───────────────────────────────────────────────────── */

export interface LogEntry {
  time: string;
  level: "INFO" | "SUCCESS" | "ERROR" | "WARN";
  agent: string;
  msg: string;
}

export interface NodeInfo {
  id: string;
  label: string;
  status: "active" | "idle" | "busy" | "error";
  tasks: number;
  description: string;
  requests: number;
  speed: string;
  accuracy: string;
}

export interface Notification {
  id: string;
  icon: string;
  text: string;
  time: string;
  read: boolean;
}

export interface GuardianState {
  /* Nexus */
  query: string;
  isProcessing: boolean;
  isFocused: boolean;
  isSubmitFlash: boolean;

  /* Mind Map */
  hoveredNode: string | null;
  selectedNode: string | null;
  zoom: number;
  panX: number;
  panY: number;
  viewMode: "mindmap" | "agentstatus";
  activeNodes: string[];
  showRipple: { x: number; y: number } | null;
  agentStatuses: Record<string, NodeInfo>;

  /* Console */
  logs: LogEntry[];
  isConsoleMinimized: boolean;
  isConsoleClosed: boolean;
  autoScroll: boolean;

  /* Data Sources */
  selectedSource: string | null;

  /* Evidence */
  expandedCards: number[];
  showMore: boolean;
  isLoadingMore: boolean;
  result: AgentResponse | null;

  /* Header */
  presentationMode: boolean;
  soundOn: boolean;
  notificationsOpen: boolean;
  profileOpen: boolean;
  notifications: Notification[];
}

/* ─── Actions ─────────────────────────────────────────────────── */

type Action =
  | { type: "SET_QUERY"; payload: string }
  | { type: "SET_FOCUSED"; payload: boolean }
  | { type: "START_PROCESSING" }
  | { type: "STOP_PROCESSING" }
  | { type: "SUBMIT_FLASH" }
  | { type: "CLEAR_FLASH" }
  | { type: "ACTIVATE_NODE"; payload: string }
  | { type: "CLEAR_ACTIVE_NODES" }
  | { type: "SET_HOVERED_NODE"; payload: string | null }
  | { type: "SET_SELECTED_NODE"; payload: string | null }
  | { type: "SET_ZOOM"; payload: number }
  | { type: "SET_PAN"; payload: { x: number; y: number } }
  | { type: "SET_VIEW_MODE"; payload: "mindmap" | "agentstatus" }
  | { type: "SHOW_RIPPLE"; payload: { x: number; y: number } | null }
  | { type: "ADD_LOG"; payload: LogEntry }
  | { type: "SET_RESULT"; payload: AgentResponse | null }
  | { type: "SET_AGENT_STATUSES"; payload: Record<string, NodeInfo> }
  | { type: "TOGGLE_CONSOLE_MINIMIZE" }
  | { type: "CLOSE_CONSOLE" }
  | { type: "OPEN_CONSOLE" }
  | { type: "SET_AUTO_SCROLL"; payload: boolean }
  | { type: "SET_SELECTED_SOURCE"; payload: string | null }
  | { type: "TOGGLE_CARD"; payload: number }
  | { type: "SET_SHOW_MORE"; payload: boolean }
  | { type: "SET_LOADING_MORE"; payload: boolean }
  | { type: "TOGGLE_PRESENTATION" }
  | { type: "TOGGLE_SOUND" }
  | { type: "TOGGLE_NOTIFICATIONS" }
  | { type: "TOGGLE_PROFILE" }
  | { type: "MARK_ALL_READ" }
  | { type: "CLOSE_ALL_DROPDOWNS" };

/* ─── Initial state ───────────────────────────────────────────── */

const defaultNotifications: Notification[] = [
  { id: "1", icon: "🔍", text: "Phát hiện 3 bài viết nghi ngờ mới", time: "2 phút trước", read: false },
  { id: "2", icon: "✅", text: "Hoàn tất xác minh case #1247", time: "15 phút trước", read: false },
  { id: "3", icon: "⚠️", text: "Agent News Scanner tải lại", time: "1 giờ trước", read: true },
];

const initialState: GuardianState = {
  query: "",
  isProcessing: false,
  isFocused: false,
  isSubmitFlash: false,
  hoveredNode: null,
  selectedNode: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  viewMode: "mindmap",
  activeNodes: [],
  showRipple: null,
  agentStatuses: {},
  logs: [],
  isConsoleMinimized: false,
  isConsoleClosed: false,
  autoScroll: true,
  selectedSource: null,
  expandedCards: [],
  showMore: false,
  isLoadingMore: false,
  result: null,
  presentationMode: false,
  soundOn: true,
  notificationsOpen: false,
  profileOpen: false,
  notifications: defaultNotifications,
};

/* ─── Reducer ─────────────────────────────────────────────────── */

function reducer(state: GuardianState, action: Action): GuardianState {
  switch (action.type) {
    case "SET_QUERY":
      return { ...state, query: action.payload };
    case "SET_FOCUSED":
      return { ...state, isFocused: action.payload };
    case "START_PROCESSING":
      return { ...state, isProcessing: true };
    case "STOP_PROCESSING":
      return { ...state, isProcessing: false };
    case "SUBMIT_FLASH":
      return { ...state, isSubmitFlash: true };
    case "CLEAR_FLASH":
      return { ...state, isSubmitFlash: false };
    case "ACTIVATE_NODE":
      return { ...state, activeNodes: [...state.activeNodes, action.payload] };
    case "CLEAR_ACTIVE_NODES":
      return { ...state, activeNodes: [] };
    case "SET_HOVERED_NODE":
      return { ...state, hoveredNode: action.payload };
    case "SET_SELECTED_NODE":
      return { ...state, selectedNode: action.payload };
    case "SET_ZOOM":
      return { ...state, zoom: Math.max(0.5, Math.min(2, action.payload)) };
    case "SET_PAN":
      return { ...state, panX: action.payload.x, panY: action.payload.y };
    case "SET_VIEW_MODE":
      return { ...state, viewMode: action.payload, selectedNode: null, hoveredNode: null };
    case "SHOW_RIPPLE":
      return { ...state, showRipple: action.payload };
    case "ADD_LOG":
      return { ...state, logs: [...state.logs, action.payload] };
    case "SET_RESULT":
      return { ...state, result: action.payload };
    case "SET_AGENT_STATUSES":
      return { ...state, agentStatuses: action.payload };
    case "TOGGLE_CONSOLE_MINIMIZE":
      return { ...state, isConsoleMinimized: !state.isConsoleMinimized };
    case "CLOSE_CONSOLE":
      return { ...state, isConsoleClosed: true };
    case "OPEN_CONSOLE":
      return { ...state, isConsoleClosed: false, isConsoleMinimized: false };
    case "SET_AUTO_SCROLL":
      return { ...state, autoScroll: action.payload };
    case "SET_SELECTED_SOURCE":
      return { ...state, selectedSource: action.payload };
    case "TOGGLE_CARD":
      return {
        ...state,
        expandedCards: state.expandedCards.includes(action.payload)
          ? state.expandedCards.filter((c) => c !== action.payload)
          : [...state.expandedCards, action.payload],
      };
    case "SET_SHOW_MORE":
      return { ...state, showMore: action.payload };
    case "SET_LOADING_MORE":
      return { ...state, isLoadingMore: action.payload };
    case "TOGGLE_PRESENTATION":
      return { ...state, presentationMode: !state.presentationMode };
    case "TOGGLE_SOUND":
      return { ...state, soundOn: !state.soundOn };
    case "TOGGLE_NOTIFICATIONS":
      return { ...state, notificationsOpen: !state.notificationsOpen, profileOpen: false };
    case "TOGGLE_PROFILE":
      return { ...state, profileOpen: !state.profileOpen, notificationsOpen: false };
    case "MARK_ALL_READ":
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) };
    case "CLOSE_ALL_DROPDOWNS":
      return { ...state, notificationsOpen: false, profileOpen: false };
    default:
      return state;
  }
}

/* ─── Context ─────────────────────────────────────────────────── */

const GuardianCtx = createContext<GuardianState>(initialState);
const DispatchCtx = createContext<Dispatch<Action>>(() => {});

export function GuardianProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <GuardianCtx.Provider value={state}>
      <DispatchCtx.Provider value={dispatch}>{children}</DispatchCtx.Provider>
    </GuardianCtx.Provider>
  );
}

export function useGuardian() {
  return useContext(GuardianCtx);
}
export function useGuardianDispatch() {
  return useContext(DispatchCtx);
}

/* ─── Node metadata map ───────────────────────────────────────── */

export const NODE_INFO: Record<string, NodeInfo> = {
  "web-crawler": { id: "web-crawler", label: "Web Crawler", status: "active", tasks: 12, description: "Thu thập dữ liệu từ các trang web", requests: 1847, speed: "120 req/s", accuracy: "99.1%" },
  "social-monitor": { id: "social-monitor", label: "Social Monitor", status: "active", tasks: 8, description: "Giám sát mạng xã hội real-time", requests: 3241, speed: "85 req/s", accuracy: "97.8%" },
  "news-scanner": { id: "news-scanner", label: "News Scanner", status: "busy", tasks: 15, description: "Quét và phân tích tin tức", requests: 2156, speed: "95 req/s", accuracy: "98.5%" },
  "doc-analyzer": { id: "doc-analyzer", label: "Doc Analyzer", status: "active", tasks: 5, description: "Phân tích văn bản pháp lý", requests: 891, speed: "45 req/s", accuracy: "99.7%" },
  "fact-checker": { id: "fact-checker", label: "Fact Checker", status: "active", tasks: 7, description: "Kiểm chứng thông tin chéo nguồn", requests: 1523, speed: "60 req/s", accuracy: "99.3%" },
  "knowledge-base": { id: "knowledge-base", label: "Knowledge Base", status: "idle", tasks: 2, description: "Cơ sở dữ liệu tri thức", requests: 4521, speed: "200 req/s", accuracy: "100%" },
  "hard-numeric": { id: "hard-numeric", label: "Hard-Numeric", status: "busy", tasks: 3, description: "Đối soát số liệu với CSDL chính thống", requests: 678, speed: "30 req/s", accuracy: "99.9%" },
  "orchestrator": { id: "orchestrator", label: "Orchestrator", status: "active", tasks: 1, description: "Điều phối toàn bộ hệ thống agent", requests: 9999, speed: "∞", accuracy: "100%" },
};

/* ─── Submission pipeline ─────────────────────────────────────── */

/* ─── Live backend hook (SSE stream) ──────────────────────────── */

export function useAgentBackend() {
  const dispatch = useGuardianDispatch();

  const analyze = useCallback(
    async (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;

      // Reset state for fresh analysis
      dispatch({ type: "SET_RESULT", payload: null });
      dispatch({ type: "CLEAR_ACTIVE_NODES" });
      dispatch({ type: "START_PROCESSING" });
      dispatch({ type: "SUBMIT_FLASH" });
      setTimeout(() => dispatch({ type: "CLEAR_FLASH" }), 300);

      try {
        const { agentService } = await import("@/services/agentAdapter");

        await agentService.analyzeStream(trimmed, (event) => {
          if (event.type === "log") {
            const payload = event.payload as { time: string; level: "INFO" | "SUCCESS" | "ERROR" | "WARN"; agent: string; msg: string };
            dispatch({ type: "ADD_LOG", payload });
            // Activate node on map based on agent name from SSE
            const nodeId = payload.agent.toLowerCase().replace(/\s+/g, "-");
            dispatch({ type: "ACTIVATE_NODE", payload: nodeId });
          }
          if (event.type === "result") {
            dispatch({ type: "SET_RESULT", payload: event.payload as unknown as AgentResponse });
            dispatch({ type: "STOP_PROCESSING" });
          }
          // Handle SSE error event — stop gracefully instead of hanging
          if (event.type === "error") {
            const payload = event.payload as { msg?: string };
            dispatch({
              type: "ADD_LOG",
              payload: {
                time: formatTime(),
                level: "ERROR",
                agent: "Orchestrator",
                msg: payload?.msg ?? "Backend returned an analysis error.",
              },
            });
            dispatch({ type: "STOP_PROCESSING" });
          }
        });
      } catch (err) {
        dispatch({
          type: "ADD_LOG",
          payload: {
            time: formatTime(),
            level: "ERROR",
            agent: "Orchestrator",
            msg: `Lỗi kết nối: ${err instanceof Error ? err.message : String(err)}`,
          },
        });
        dispatch({ type: "STOP_PROCESSING" });
      }
    },
    [dispatch],
  );

  return analyze;
}

function formatTime(offsetSec = 0) {
  const d = new Date();
  d.setSeconds(d.getSeconds() + offsetSec);
  return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}:${d.getSeconds().toString().padStart(2, "0")}.${d.getMilliseconds().toString().padStart(3, "0")}`;
}

// Verdict chuẩn hóa — matches Python backend contract
export type Verdict = "REAL" | "FAKE" | "UNCERTAIN" | "UNKNOWN";

// 1 claim
export interface ClaimResult {
  claim: string;
  verdict: Verdict;
  confidence: number;       // 0.0–1.0
  reasoning: string;
  evidence?: EvidenceItem[];
}

// 1 bằng chứng
export interface EvidenceItem {
  content: string;
  source: string;
  url?: string;
  authority: "high" | "medium" | "low";
}

// Log event từ agent (SSE-streamable)
export interface AgentLog {
  time: string;
  level: "INFO" | "SUCCESS" | "ERROR" | "WARN";
  agent: string;
  msg: string;
}

// Response tổng hợp từ backend
export interface AgentResponse {
  verdict: Verdict;
  confidence: number;
  summary: string;
  claims: ClaimResult[];
  logs: AgentLog[];
  processingMs: number;
}

// SSE event wrapper
export interface SSEEvent {
  type: "log" | "result" | "error";
  payload: AgentLog | AgentResponse;
}

// Node info từ status endpoint
export interface NodeInfo {
  id: string;
  label: string;
  status: "active" | "idle" | "busy" | "error";
  tasks?: number;
  description?: string;
}

export interface StatusResponse {
  agents: Record<string, NodeInfo>;
  is_busy: boolean;
  health: string;
}
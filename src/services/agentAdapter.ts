import type { AgentResponse, SSEEvent, StatusResponse } from "@/types/agent";

const SSE_LINE_REGEX = /^data:\s*(.+)$/;

export class AgentAdapter {
  private baseUrl: string;
  private pendingFetch: AbortController | null = null;
  private _isProcessing = false;

  constructor(baseUrl = "http://localhost:8000") {
    this.baseUrl = baseUrl;
  }

  setBaseUrl(url: string) {
    this.baseUrl = url;
  }

  get isProcessing(): boolean {
    return this._isProcessing;
  }

  async analyze(text: string): Promise<AgentResponse> {
    const res = await fetch(`${this.baseUrl}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`Backend error: ${res.status}`);
    return res.json();
  }

  async analyzeStream(text: string, onEvent: (event: SSEEvent) => void): Promise<void> {
    // Prevent concurrent submission
    if (this._isProcessing) {
      throw new Error("Already processing a request");
    }

    // Cancel any pending request
    if (this.pendingFetch) {
      this.pendingFetch.abort();
    }

    const controller = new AbortController();
    this.pendingFetch = controller;
    this._isProcessing = true;

    try {
      const response = await fetch(`${this.baseUrl}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.status}`);
      }

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("text/event-stream")) {
        throw new Error("Server không hỗ trợ streaming");
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("No response body reader available");
      }

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Decode chunk and append to buffer
        buffer += decoder.decode(value, { stream: true });

        // Split on "\n\n" — the SSE message boundary
        // Keep the last incomplete segment in the buffer
        const messages = buffer.split("\n\n");
        buffer = messages.pop() || "";

        for (const message of messages) {
          if (!message.trim()) continue;

          // Extract "data: <json>" line
          for (const line of message.split("\n")) {
            const match = line.trim().match(SSE_LINE_REGEX);
            if (match) {
              const raw = match[1];
              try {
                const parsed = JSON.parse(raw);
                onEvent(parsed as SSEEvent);
              } catch {
                // Malformed JSON — skip silently
                console.warn("[AgentAdapter] Skipped unparseable SSE data:", raw.slice(0, 100));
              }
            }
          }
        }
      }

      // Flush remaining buffer content
      if (buffer.trim()) {
        const remaining = buffer.trim().split("\n");
        for (const line of remaining) {
          const match = line.match(SSE_LINE_REGEX);
          if (match) {
            try {
              const parsed = JSON.parse(match[1]);
              onEvent(parsed as SSEEvent);
            } catch {
              console.warn("[AgentAdapter] Skipped unparseable SSE data on flush:", match[1].slice(0, 100));
            }
          }
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return; // User cancelled
      }
      throw err;
    } finally {
      this._isProcessing = false;
      this.pendingFetch = null;
    }
  }

  async getStatus(): Promise<StatusResponse> {
    const res = await fetch(`${this.baseUrl}/api/status`);
    if (!res.ok) throw new Error(`Status check failed: ${res.status}`);
    return res.json();
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/api/health`);
      return res.ok;
    } catch {
      return false;
    }
  }
}

// Singleton — use NEXT_PUBLIC_API_BASE_URL env var (set in .env.local for dev).
// Fallback: "" (relative, relies on Next.js proxy) or explicit URL for production.
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
export const agentService = new AgentAdapter(BASE_URL);
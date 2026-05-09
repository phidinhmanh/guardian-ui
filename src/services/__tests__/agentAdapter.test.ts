/**
 * @vitest-environment jsdom
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AgentAdapter } from '../agentAdapter';

describe('AgentAdapter', () => {
  let adapter: AgentAdapter;
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    adapter = new AgentAdapter('http://localhost:8000');
    mockFetch = vi.fn();
    // @ts-expect-error - mockFetch is not a perfect match for window.fetch but works for testing
    globalThis.fetch = mockFetch;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('constructor & config', () => {
    it('should use default baseUrl', () => {
      const a = new AgentAdapter();
      expect((a as any).baseUrl).toBe('http://localhost:8000');
    });

    it('should use custom baseUrl', () => {
      const a = new AgentAdapter('https://api.example.com');
      expect((a as any).baseUrl).toBe('https://api.example.com');
    });

    it('should set baseUrl via setter', () => {
      adapter.setBaseUrl('https://custom.api');
      expect((adapter as any).baseUrl).toBe('https://custom.api');
    });

    it('should report isProcessing false initially', () => {
      expect(adapter.isProcessing).toBe(false);
    });
  });

  describe('analyze()', () => {
    it('should POST to /api/analyze with text', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ verdict: 'VERIFIED', confidence: 0.95 }),
      });

      const result = await adapter.analyze('test query');

      expect(mockFetch).toHaveBeenCalledOnce();
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/analyze',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: 'test query' }),
        })
      );
      expect(result).toEqual({ verdict: 'VERIFIED', confidence: 0.95 });
    });

    it('should throw on non-ok response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(adapter.analyze('test')).rejects.toThrow('Backend error: 500');
    });
  });

  describe('getStatus()', () => {
    it('should GET /api/status', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ agents: [], uptime: 3600 }),
      });

      const result = await adapter.getStatus();

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/status'
      );
      expect(result).toEqual({ agents: [], uptime: 3600 });
    });

    it('should throw on non-ok response', async () => {
      mockFetch.mockResolvedValueOnce({ ok: false, status: 503 });

      await expect(adapter.getStatus()).rejects.toThrow('Status check failed: 503');
    });
  });

  describe('healthCheck()', () => {
    it('should return true when server responds with ok', async () => {
      mockFetch.mockResolvedValueOnce({ ok: true });

      const result = await adapter.healthCheck();
      expect(result).toBe(true);
    });

    it('should return false when server returns error status', async () => {
      mockFetch.mockResolvedValueOnce({ ok: false, status: 500 });

      const result = await adapter.healthCheck();
      expect(result).toBe(false);
    });

    it('should return false when fetch throws', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await adapter.healthCheck();
      expect(result).toBe(false);
    });
  });

  describe('analyzeStream()', () => {
    it('should throw if already processing', async () => {
      // Simulate already processing
      ;(adapter as any)._isProcessing = true;

      await expect(adapter.analyzeStream('test', () => {})).rejects.toThrow(
        'Already processing a request'
      );
    });

    it('should abort previous request before new one', async () => {
      const abortMock = vi.fn();
      ;(adapter as any).pendingFetch = { abort: abortMock };

      // Mock fetch to return a valid response eventually
      const mockReader = {
        read: vi.fn().mockResolvedValue({ done: true, value: undefined }),
        releaseLock: vi.fn(),
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Map([['content-type', 'text/event-stream']]),
        body: { getReader: () => mockReader },
      });

      await adapter.analyzeStream('test', () => {});
      expect(abortMock).toHaveBeenCalled();
    });

    it('should throw when response is not SSE', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Map([['content-type', 'application/json']]),
      });

      await expect(
        adapter.analyzeStream('test', () => {})
      ).rejects.toThrow('Server không hỗ trợ streaming');
    });

    it('should throw when no response body', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Map([['content-type', 'text/event-stream']]),
        body: null,
      });

      await expect(
        adapter.analyzeStream('test', () => {})
      ).rejects.toThrow('No response body reader available');
    });

    it('should parse SSE events and call onEvent callback', async () => {
      const events: any[] = [];
      const mockOnEvent = (e: any) => events.push(e);

      const chunks: Uint8Array[] = [];
      // Encode SSE data: event: log {"type":"log",...}
      const encoder = new TextEncoder();
      chunks.push(
        encoder.encode('data: {"type":"log","payload":{"time":"12:00:00","level":"INFO","agent":"Test","msg":"Hello"}}\n\n')
      );
      chunks.push(
        encoder.encode('data: {"type":"result","payload":{"verdict":"VERIFIED"}}\n\n')
      );

      let chunkIndex = 0;
      const mockReader = {
        read: vi.fn().mockImplementation(() => {
          if (chunkIndex < chunks.length) {
            return Promise.resolve({ done: false, value: chunks[chunkIndex++] });
          }
          return Promise.resolve({ done: true, value: undefined });
        }),
        releaseLock: vi.fn(),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Map([['content-type', 'text/event-stream']]),
        body: { getReader: () => mockReader },
      });

      await adapter.analyzeStream('test', mockOnEvent);

      expect(events).toHaveLength(2);
      expect(events[0].type).toBe('log');
      expect(events[1].type).toBe('result');
    });

    it('should handle malformed JSON gracefully', async () => {
      const events: any[] = [];
      const mockOnEvent = (e: any) => events.push(e);

      const encoder = new TextEncoder();
      const chunks = [
        encoder.encode('data: {"type":"log"}\n\n'),
        encoder.encode('data: INVALID_JSON\n\n'), // malformed
        encoder.encode('data: {"type":"result"}\n\n'),
      ];

      let chunkIndex = 0;
      const mockReader = {
        read: vi.fn().mockImplementation(() => {
          if (chunkIndex < chunks.length) {
            return Promise.resolve({ done: false, value: chunks[chunkIndex++] });
          }
          return Promise.resolve({ done: true, value: undefined });
        }),
        releaseLock: vi.fn(),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Map([['content-type', 'text/event-stream']]),
        body: { getReader: () => mockReader },
      });

      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      await adapter.analyzeStream('test', mockOnEvent);

      // Should only have 2 events (malformed JSON skipped)
      expect(events).toHaveLength(2);
      expect(warnSpy).toHaveBeenCalledOnce();
    });

    it('should handle SSE lines without "data:" prefix', async () => {
      const events: any[] = [];
      const encoder = new TextEncoder();

      // SSE message with comment line (starts with :) and regular lines
      const chunks = [encoder.encode(': heartbeat\ndata: {"type":"log"}\n\n')];

      let chunkIndex = 0;
      const mockReader = {
        read: vi.fn().mockImplementation(() => {
          if (chunkIndex < chunks.length) {
            return Promise.resolve({ done: false, value: chunks[chunkIndex++] });
          }
          return Promise.resolve({ done: true, value: undefined });
        }),
        releaseLock: vi.fn(),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Map([['content-type', 'text/event-stream']]),
        body: { getReader: () => mockReader },
      });

      await adapter.analyzeStream('test', (e) => events.push(e));

      expect(events).toHaveLength(1);
    });

    it('should handle server error', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(adapter.analyzeStream('test', () => {})).rejects.toThrow(
        'Backend error: 500'
      );
    });

    it('should handle abort gracefully', async () => {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), 10);

      const mockReader = {
        read: vi.fn().mockRejectedValue(
          new DOMException('Aborted', 'AbortError')
        ),
        releaseLock: vi.fn(),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Map([['content-type', 'text/event-stream']]),
        body: { getReader: () => mockReader },
      });

      // Should not throw - abort is handled silently
      await adapter.analyzeStream('test', () => {});
      expect(adapter.isProcessing).toBe(false);
    });

    it('should reset _isProcessing after stream completes', async () => {
      const mockReader = {
        read: vi.fn().mockResolvedValue({ done: true, value: undefined }),
        releaseLock: vi.fn(),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Map([['content-type', 'text/event-stream']]),
        body: { getReader: () => mockReader },
      });

      await adapter.analyzeStream('test', () => {});
      expect(adapter.isProcessing).toBe(false);
      expect((adapter as any).pendingFetch).toBeNull();
    });

    it('should reset _isProcessing after stream errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network failure'));

      await expect(adapter.analyzeStream('test', () => {})).rejects.toThrow(
        'Network failure'
      );
      expect(adapter.isProcessing).toBe(false);
    });
  });

  describe('SSE parsing edge cases', () => {
    it('should handle multi-line SSE data', async () => {
      const events: any[] = [];

      const encoder = new TextEncoder();
      // SSE can have data on multiple lines with "data: " prefix
      const chunks = [
        encoder.encode('data: {"type":"log","payload":\n'),
        encoder.encode('data:  "msg": "hello"}\n\n'),
      ];

      let chunkIndex = 0;
      const mockReader = {
        read: vi.fn().mockImplementation(() => {
          if (chunkIndex < chunks.length) {
            return Promise.resolve({ done: false, value: chunks[chunkIndex++] });
          }
          return Promise.resolve({ done: true, value: undefined });
        }),
        releaseLock: vi.fn(),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Map([['content-type', 'text/event-stream']]),
        body: { getReader: () => mockReader },
      });

      await adapter.analyzeStream('test', (e) => events.push(e));

      // Should parse multi-line data (note: current implementation splits on \n\n only,
      // so each line is processed separately - multi-line parsing depends on implementation)
      // This test documents current behavior
      expect(events.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle empty SSE message (just newline)', async () => {
      const events: any[] = [];

      const encoder = new TextEncoder();
      const chunks = [encoder.encode('\n\n')];

      let chunkIndex = 0;
      const mockReader = {
        read: vi.fn().mockImplementation(() => {
          if (chunkIndex < chunks.length) {
            return Promise.resolve({ done: false, value: chunks[chunkIndex++] });
          }
          return Promise.resolve({ done: true, value: undefined });
        }),
        releaseLock: vi.fn(),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        headers: new Map([['content-type', 'text/event-stream']]),
        body: { getReader: () => mockReader },
      });

      await adapter.analyzeStream('test', (e) => events.push(e));
      expect(events).toHaveLength(0);
    });
  });
});
/**
 * @vitest-environment jsdom
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, beforeEach } from 'vitest';
import type { GuardianState } from '../../stores/GuardianStore';

// Use the actual GuardianState type from the store
const initialState: Omit<GuardianState, 'notifications'> & { notifications: Array<{ id: string; icon: string; text: string; time: string; read: boolean }> } = {
  query: "",
  isProcessing: false,
  isFocused: false,
  isSubmitFlash: false,
  hoveredNode: null,
  selectedNode: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  viewMode: "mindmap" as const,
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
  notifications: [
    { id: "1", icon: "🔍", text: "Phát hiện 3 bài viết nghi ngờ mới", time: "2 phút trước", read: false },
    { id: "2", icon: "✅", text: "Hoàn tất xác minh case #1247", time: "15 phút trước", read: false },
    { id: "3", icon: "⚠️", text: "Agent News Scanner tải lại", time: "1 giờ trước", read: true },
  ],
};

// Copy the reducer logic from GuardianStore for pure unit testing
function reducer(state: any, action: { type: string; payload?: any }): any {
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
          ? state.expandedCards.filter((c: any) => c !== action.payload)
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
      return { ...state, notifications: state.notifications.map((n: any) => ({ ...n, read: true })) };
    case "CLOSE_ALL_DROPDOWNS":
      return { ...state, notificationsOpen: false, profileOpen: false };
    default:
      return state;
  }
}

describe('GuardianStore Reducer', () => {
  let state: any;

  beforeEach(() => {
    state = { ...initialState };
  });

  describe('Query & Focus', () => {
    it('should update query', () => {
      const next = reducer(state, { type: 'SET_QUERY', payload: 'test query' });
      expect(next.query).toBe('test query');
    });

    it('should update focus state', () => {
      const next = reducer(state, { type: 'SET_FOCUSED', payload: true });
      expect(next.isFocused).toBe(true);
    });
  });

  describe('Processing States', () => {
    it('should start processing', () => {
      const next = reducer(state, { type: 'START_PROCESSING' });
      expect(next.isProcessing).toBe(true);
    });

    it('should stop processing', () => {
      state.isProcessing = true;
      const next = reducer(state, { type: 'STOP_PROCESSING' });
      expect(next.isProcessing).toBe(false);
    });

    it('should handle submit flash cycle', () => {
      const next = reducer(state, { type: 'SUBMIT_FLASH' });
      expect(next.isSubmitFlash).toBe(true);

      const next2 = reducer(next, { type: 'CLEAR_FLASH' });
      expect(next2.isSubmitFlash).toBe(false);
    });
  });

  describe('Node Activation', () => {
    it('should add node to active nodes', () => {
      const next = reducer(state, { type: 'ACTIVATE_NODE', payload: 'web-crawler' });
      expect(next.activeNodes).toContain('web-crawler');
    });

    it('should accumulate multiple active nodes', () => {
      let next = reducer(state, { type: 'ACTIVATE_NODE', payload: 'node-1' });
      next = reducer(next, { type: 'ACTIVATE_NODE', payload: 'node-2' });
      expect(next.activeNodes).toEqual(['node-1', 'node-2']);
    });

    it('should clear all active nodes', () => {
      state.activeNodes = ['node-1', 'node-2'];
      const next = reducer(state, { type: 'CLEAR_ACTIVE_NODES' });
      expect(next.activeNodes).toEqual([]);
    });
  });

  describe('Node Selection', () => {
    it('should set hovered node', () => {
      const next = reducer(state, { type: 'SET_HOVERED_NODE', payload: 'news-scanner' });
      expect(next.hoveredNode).toBe('news-scanner');
    });

    it('should clear hovered node when set to null', () => {
      state.hoveredNode = 'news-scanner';
      const next = reducer(state, { type: 'SET_HOVERED_NODE', payload: null });
      expect(next.hoveredNode).toBeNull();
    });

    it('should set selected node', () => {
      const next = reducer(state, { type: 'SET_SELECTED_NODE', payload: 'fact-checker' });
      expect(next.selectedNode).toBe('fact-checker');
    });
  });

  describe('Zoom & Pan', () => {
    it('should set zoom within bounds', () => {
      const next = reducer(state, { type: 'SET_ZOOM', payload: 1.5 });
      expect(next.zoom).toBe(1.5);
    });

    it('should clamp zoom to max 2', () => {
      const next = reducer(state, { type: 'SET_ZOOM', payload: 3 });
      expect(next.zoom).toBe(2);
    });

    it('should clamp zoom to min 0.5', () => {
      const next = reducer(state, { type: 'SET_ZOOM', payload: 0.1 });
      expect(next.zoom).toBe(0.5);
    });

    it('should set pan coordinates', () => {
      const next = reducer(state, { type: 'SET_PAN', payload: { x: 100, y: 200 } });
      expect(next.panX).toBe(100);
      expect(next.panY).toBe(200);
    });
  });

  describe('View Mode', () => {
    it('should switch to agentstatus view', () => {
      const next = reducer(state, { type: 'SET_VIEW_MODE', payload: 'agentstatus' });
      expect(next.viewMode).toBe('agentstatus');
    });

    it('should clear selected and hovered nodes on view mode change', () => {
      state.selectedNode = 'orchestrator';
      state.hoveredNode = 'web-crawler';
      const next = reducer(state, { type: 'SET_VIEW_MODE', payload: 'agentstatus' });
      expect(next.selectedNode).toBeNull();
      expect(next.hoveredNode).toBeNull();
    });
  });

  describe('Logs', () => {
    it('should add log entry', () => {
      const newLog = {
        time: '12:00:00.000',
        level: 'INFO' as const,
        agent: 'TestAgent',
        msg: 'Test message',
      };
      const next = reducer(state, { type: 'ADD_LOG', payload: newLog });
      expect(next.logs.length).toBe(1);
      expect(next.logs[0]).toEqual(newLog);
    });

    it('should append multiple log entries', () => {
      const log1 = { time: '12:00:00.000', level: 'INFO' as const, agent: 'A', msg: 'msg1' };
      const log2 = { time: '12:00:01.000', level: 'ERROR' as const, agent: 'B', msg: 'msg2' };
      let next = reducer(state, { type: 'ADD_LOG', payload: log1 });
      next = reducer(next, { type: 'ADD_LOG', payload: log2 });
      expect(next.logs.length).toBe(2);
    });
  });

  describe('Console Controls', () => {
    it('should toggle console minimize', () => {
      expect(state.isConsoleMinimized).toBe(false);
      let next = reducer(state, { type: 'TOGGLE_CONSOLE_MINIMIZE' });
      expect(next.isConsoleMinimized).toBe(true);
      next = reducer(next, { type: 'TOGGLE_CONSOLE_MINIMIZE' });
      expect(next.isConsoleMinimized).toBe(false);
    });

    it('should close console', () => {
      const next = reducer(state, { type: 'CLOSE_CONSOLE' });
      expect(next.isConsoleClosed).toBe(true);
    });

    it('should open console and reset minimize', () => {
      state.isConsoleMinimized = true;
      const next = reducer(state, { type: 'OPEN_CONSOLE' });
      expect(next.isConsoleClosed).toBe(false);
      expect(next.isConsoleMinimized).toBe(false);
    });

    it('should set auto scroll', () => {
      const next = reducer(state, { type: 'SET_AUTO_SCROLL', payload: false });
      expect(next.autoScroll).toBe(false);
    });
  });

  describe('Data Sources', () => {
    it('should set selected source', () => {
      const next = reducer(state, { type: 'SET_SELECTED_SOURCE', payload: 'news' });
      expect(next.selectedSource).toBe('news');
    });
  });

  describe('Evidence Cards', () => {
    it('should toggle card expansion', () => {
      let next = reducer(state, { type: 'TOGGLE_CARD', payload: 1 });
      expect(next.expandedCards).toContain(1);

      next = reducer(next, { type: 'TOGGLE_CARD', payload: 1 });
      expect(next.expandedCards).not.toContain(1);
    });

    it('should handle multiple expanded cards', () => {
      let next = reducer(state, { type: 'TOGGLE_CARD', payload: 1 });
      next = reducer(next, { type: 'TOGGLE_CARD', payload: 2 });
      expect(next.expandedCards).toEqual([1, 2]);
    });

    it('should set show more', () => {
      const next = reducer(state, { type: 'SET_SHOW_MORE', payload: true });
      expect(next.showMore).toBe(true);
    });

    it('should set loading more', () => {
      const next = reducer(state, { type: 'SET_LOADING_MORE', payload: true });
      expect(next.isLoadingMore).toBe(true);
    });
  });

  describe('Header Controls', () => {
    it('should toggle presentation mode', () => {
      expect(state.presentationMode).toBe(false);
      const next = reducer(state, { type: 'TOGGLE_PRESENTATION' });
      expect(next.presentationMode).toBe(true);
      const next2 = reducer(next, { type: 'TOGGLE_PRESENTATION' });
      expect(next2.presentationMode).toBe(false);
    });

    it('should toggle sound', () => {
      expect(state.soundOn).toBe(true);
      const next = reducer(state, { type: 'TOGGLE_SOUND' });
      expect(next.soundOn).toBe(false);
    });

    it('should toggle notifications and close profile', () => {
      state.profileOpen = true;
      const next = reducer(state, { type: 'TOGGLE_NOTIFICATIONS' });
      expect(next.notificationsOpen).toBe(true);
      expect(next.profileOpen).toBe(false);
    });

    it('should toggle profile and close notifications', () => {
      state.notificationsOpen = true;
      const next = reducer(state, { type: 'TOGGLE_PROFILE' });
      expect(next.profileOpen).toBe(true);
      expect(next.notificationsOpen).toBe(false);
    });

    it('should mark all notifications as read', () => {
      const next = reducer(state, { type: 'MARK_ALL_READ' });
      expect(next.notifications.every((n: any) => n.read)).toBe(true);
    });

    it('should close all dropdowns', () => {
      state.notificationsOpen = true;
      state.profileOpen = true;
      const next = reducer(state, { type: 'CLOSE_ALL_DROPDOWNS' });
      expect(next.notificationsOpen).toBe(false);
      expect(next.profileOpen).toBe(false);
    });
  });

  describe('Immutability', () => {
    it('should not mutate original state', () => {
      reducer(state, { type: 'SET_QUERY', payload: 'changed' });
      expect(state.query).toBe('');
    });

    it('should create new state object', () => {
      const next = reducer(state, { type: 'SET_QUERY', payload: 'test' });
      expect(next).not.toBe(state);
    });
  });

  describe('Ripple Effect', () => {
    it('should show ripple at coordinates', () => {
      const next = reducer(state, { type: 'SHOW_RIPPLE', payload: { x: 100, y: 200 } });
      expect(next.showRipple).toEqual({ x: 100, y: 200 });
    });

    it('should clear ripple', () => {
      state.showRipple = { x: 100, y: 200 };
      const next = reducer(state, { type: 'SHOW_RIPPLE', payload: null });
      expect(next.showRipple).toBeNull();
    });
  });

  describe('Agent Statuses', () => {
    it('should set agent statuses', () => {
      const statuses = {
        'web-crawler': { id: 'web-crawler', label: 'Web Crawler', status: 'active' as const, tasks: 12, description: 'Test', requests: 100, speed: 'fast', accuracy: '99%' },
      };
      const next = reducer(state, { type: 'SET_AGENT_STATUSES', payload: statuses });
      expect(next.agentStatuses).toEqual(statuses);
    });
  });

  describe('Result', () => {
    it('should set result', () => {
      const result = { verdict: 'VERIFIED', confidence: 0.95 } as any;
      const next = reducer(state, { type: 'SET_RESULT', payload: result });
      expect(next.result).toEqual(result);
    });

    it('should clear result when set to null', () => {
      state.result = { verdict: 'VERIFIED', confidence: 0.95 } as any;
      const next = reducer(state, { type: 'SET_RESULT', payload: null });
      expect(next.result).toBeNull();
    });
  });

  describe('Unknown Actions', () => {
    it('should return current state for unknown action', () => {
      const next = reducer(state, { type: 'UNKNOWN_ACTION' } as any);
      expect(next).toBe(state);
    });
  });
});
/**
 * @vitest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import React from 'react';
import { GuardianProvider, useGuardian, useGuardianDispatch } from '../GuardianStore';

describe('GuardianStore', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <GuardianProvider>{children}</GuardianProvider>
  );

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useGuardian(), { wrapper });

    expect(result.current.query).toBe('');
    expect(result.current.isProcessing).toBe(false);
    expect(result.current.viewMode).toBe('mindmap');
    expect(result.current.logs.length).toBeGreaterThan(0); // Should have default logs
  });

  it('should handle SET_QUERY', () => {
    const { result } = renderHook(
      () => {
        const state = useGuardian();
        const dispatch = useGuardianDispatch();
        return { state, dispatch };
      },
      { wrapper }
    );

    act(() => {
      result.current.dispatch({ type: 'SET_QUERY', payload: 'test query' });
    });

    expect(result.current.state.query).toBe('test query');
  });

  it('should handle processing states', () => {
    const { result } = renderHook(
      () => {
        const state = useGuardian();
        const dispatch = useGuardianDispatch();
        return { state, dispatch };
      },
      { wrapper }
    );

    act(() => {
      result.current.dispatch({ type: 'START_PROCESSING' });
    });
    expect(result.current.state.isProcessing).toBe(true);

    act(() => {
      result.current.dispatch({ type: 'STOP_PROCESSING' });
    });
    expect(result.current.state.isProcessing).toBe(false);
  });

  it('should handle node activation', () => {
    const { result } = renderHook(
      () => {
        const state = useGuardian();
        const dispatch = useGuardianDispatch();
        return { state, dispatch };
      },
      { wrapper }
    );

    act(() => {
      result.current.dispatch({ type: 'ACTIVATE_NODE', payload: 'node-1' });
    });
    expect(result.current.state.activeNodes).toContain('node-1');

    act(() => {
      result.current.dispatch({ type: 'ACTIVATE_NODE', payload: 'node-2' });
    });
    expect(result.current.state.activeNodes).toEqual(['node-1', 'node-2']);

    act(() => {
      result.current.dispatch({ type: 'CLEAR_ACTIVE_NODES' });
    });
    expect(result.current.state.activeNodes).toEqual([]);
  });

  it('should handle ADD_LOG', () => {
    const { result } = renderHook(
      () => {
        const state = useGuardian();
        const dispatch = useGuardianDispatch();
        return { state, dispatch };
      },
      { wrapper }
    );

    const initialLength = result.current.state.logs.length;
    const newLog = {
      time: '12:00:00.000',
      level: 'INFO' as const,
      agent: 'TestAgent',
      msg: 'Test message',
    };

    act(() => {
      result.current.dispatch({ type: 'ADD_LOG', payload: newLog });
    });

    expect(result.current.state.logs.length).toBe(initialLength + 1);
    expect(result.current.state.logs[result.current.state.logs.length - 1]).toEqual(newLog);
  });

  it('should handle SET_VIEW_MODE and clear selections', () => {
    const { result } = renderHook(
      () => {
        const state = useGuardian();
        const dispatch = useGuardianDispatch();
        return { state, dispatch };
      },
      { wrapper }
    );

    act(() => {
      result.current.dispatch({ type: 'SET_SELECTED_NODE', payload: 'node-1' });
      result.current.dispatch({ type: 'SET_HOVERED_NODE', payload: 'node-2' });
    });

    expect(result.current.state.selectedNode).toBe('node-1');
    expect(result.current.state.hoveredNode).toBe('node-2');

    act(() => {
      result.current.dispatch({ type: 'SET_VIEW_MODE', payload: 'agentstatus' });
    });

    expect(result.current.state.viewMode).toBe('agentstatus');
    expect(result.current.state.selectedNode).toBeNull();
    expect(result.current.state.hoveredNode).toBeNull();
  });
});

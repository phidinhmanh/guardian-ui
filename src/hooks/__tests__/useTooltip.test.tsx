/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useTooltip } from '../useTooltip';
import React from 'react';
import { createPortal } from 'react-dom';

// Mock react-dom
vi.mock('react-dom', () => ({
  createPortal: vi.fn((node, container) => ({
    type: 'Portal',
    node,
    container,
  })),
}));

describe('useTooltip', () => {
  beforeEach(() => {
    // Setup portal root
    const portalRoot = document.createElement('div');
    portalRoot.id = 'portal-root';
    document.body.appendChild(portalRoot);
  });

  afterEach(() => {
    // Cleanup portal root
    const portalRoot = document.getElementById('portal-root');
    if (portalRoot) {
      document.body.removeChild(portalRoot);
    }
    vi.clearAllMocks();
  });

  it('should return null when not active', () => {
    const { result } = renderHook(() => useTooltip(false, <div>Tooltip Content</div>));
    expect(result.current).toBeNull();
  });

  it('should return null when portal-root does not exist', () => {
    // Remove portal root
    const portalRoot = document.getElementById('portal-root');
    if (portalRoot) document.body.removeChild(portalRoot);

    const { result } = renderHook(() => useTooltip(true, <div>Tooltip Content</div>));
    expect(result.current).toBeNull();
  });

  it('should call createPortal when active and portal-root exists', () => {
    const content = <div data-testid="tooltip-content">Tooltip Content</div>;
    const { result } = renderHook(() => useTooltip(true, content));

    expect(createPortal).toHaveBeenCalledTimes(1);

    // Check if the portal was created with the correct container
    const portalRoot = document.getElementById('portal-root');
    expect((result.current as any)?.container).toBe(portalRoot);
    expect((result.current as any)?.type).toBe('Portal');
  });

  it('should return null during SSR (window is undefined)', () => {
    // Instead of completely removing window which breaks RTL,
    // we'll temporarily override typeof window behavior using a vi spy or just test the hook directly without RTL
    // Since it's a simple pure function essentially, we can just call it
    const originalWindow = global.window;
    // @ts-expect-error - intentionally removing window for SSR test
    delete global.window;

    // Call hook directly instead of via renderHook to avoid ReactDOM issues
    const result = useTooltip(true, <div>Tooltip Content</div>);
    expect(result).toBeNull();

    // Restore window
    global.window = originalWindow;
  });
});
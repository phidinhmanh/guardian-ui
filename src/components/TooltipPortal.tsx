/**
 * TooltipPortal — renders a tooltip via React.createPortal.
 *
 * Solves z-index stacking context issues when tooltips appear over
 * modals, dropdowns, or animated overlays. The portal attaches to
 * #portal-root so all tooltips float above everything in the tree.
 *
 * Usage:
 *   <TooltipPortal visible={isHovered} content={<p>Tooltip text</p>} />
 */
"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";

interface TooltipPortalProps {
  visible: boolean;
  content: React.ReactNode;
  /** Anchor element to position relative to. If omitted, uses document.body. */
  anchorRef?: React.RefObject<HTMLElement | null>;
  /** Additional CSS classes for the tooltip container */
  className?: string;
  /** Style overrides */
  style?: React.CSSProperties;
}

export function TooltipPortal({ visible, content, anchorRef, className = "", style }: TooltipPortalProps) {
  const [pos, setPos] = useState({ top: 0, left: 0, width: 180 });
  const [hasAnchor, setHasAnchor] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Position update on scroll/resize
  const updatePos = useCallback(() => {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      const ttEl = tooltipRef.current;
      const ttW = ttEl?.offsetWidth || 180;
      const ttH = ttEl?.offsetHeight || 40;
      let left = rect.left + rect.width / 2 - ttW / 2;
      // Clamp to viewport
      left = Math.max(8, Math.min(left, window.innerWidth - ttW - 8));
      setPos((current) => {
        const next = { top: rect.top - ttH - 8, left, width: ttW };
        if (current.top === next.top && current.left === next.left && current.width === next.width) {
          return current;
        }
        return next;
      });
    }
  }, [anchorRef]);

  useEffect(() => {
    setHasAnchor(!!anchorRef?.current);
  }, [anchorRef]);

  useEffect(() => {
    if (!visible || !anchorRef?.current) return;
    updatePos();
    window.addEventListener("scroll", updatePos, { passive: true, capture: true });
    window.addEventListener("resize", updatePos);
    const ro = new ResizeObserver(() => {
      updatePos();
    });
    ro.observe(anchorRef.current);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
      ro.disconnect();
    };
  }, [visible, anchorRef, updatePos]);

  if (!visible || typeof window === "undefined") return null;

  const portalRoot = document.getElementById("portal-root");
  if (!portalRoot) return null;

  return createPortal(
    <div
      ref={tooltipRef}
      className={`guardian-tooltip fixed ${className}`}
      style={{
        top: pos.top,
        left: pos.left,
        minWidth: hasAnchor ? undefined : 160,
        ...style,
      }}
    >
      {content}
    </div>,
    portalRoot,
  );
}

/**
 * Simple positioned tooltip when no anchor ref is available.
 * Positions relative to the mouse or a fixed anchor element.
 */
export function FixedTooltip({
  visible,
  content,
  anchorRef,
  className = "",
  style,
}: TooltipPortalProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!visible || !anchorRef?.current) return;

    const rect = anchorRef.current.getBoundingClientRect();
    const ttEl = tooltipRef.current;
    const ttW = ttEl?.offsetWidth || 180;
    const ttH = ttEl?.offsetHeight || 40;

    let left = rect.left + rect.width / 2 - ttW / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - ttW - 8));
    setPos({ top: rect.top - ttH - 8, left });
  }, [visible, anchorRef]);

  if (!visible || typeof window === "undefined") return null;

  const portalRoot = document.getElementById("portal-root");
  if (!portalRoot) return null;

  return createPortal(
    <div ref={tooltipRef} className={`guardian-tooltip fixed ${className}`} style={{ top: pos.top, left: pos.left, ...style }}>
      {content}
    </div>,
    portalRoot,
  );
}
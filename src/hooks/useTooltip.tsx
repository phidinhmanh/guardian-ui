"use client";
import { createPortal } from "react-dom";

/**
 * useTooltip — Renders a floating tooltip anchored to a trigger element.
 *
 * Usage:
 *   const tooltip = useTooltip(triggerRef, children);
 *   // tooltip is now a React element you can render anywhere in your tree
 *
 * Returns null if the portal root is not available (SSR safety).
 */
export function useTooltip(active: boolean, children: React.ReactNode, _offsetY = 8): React.ReactPortal | null {
  if (!active || typeof window === "undefined") return null;

  const portalRoot = document.getElementById("portal-root");
  if (!portalRoot) return null;

  return createPortal(
    <div
      className="guardian-tooltip"
      style={{
        zIndex: 9999,
        maxWidth: "300px",
      }}
    >
      {children}
    </div>,
    portalRoot,
  );
}
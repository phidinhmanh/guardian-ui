"use client";
import { useEffect, useState } from "react";

/**
 * PortalRoot - mounts portal containers into document.body.
 *
 * Tooltips and modals rendered via React.createPortal need a DOM anchor.
 * This component creates that anchor once on mount so tooltip components
 * across the tree can attach without worrying about z-index stacking context.
 */
export function PortalRoot() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Create a stable portal root div
    const existing = document.getElementById("portal-root");
    if (!existing) {
      const root = document.createElement("div");
      root.id = "portal-root";
      root.setAttribute("aria-hidden", "true");
      document.body.appendChild(root);
    }
    // Delay to avoid cascading render warning while still ensuring client-only mount
    const timer = setTimeout(() => setMounted(true), 0);

    return () => {
      clearTimeout(timer);
      // Cleanup on unmount (e.g., hot-reload in dev)
      const el = document.getElementById("portal-root");
      if (el) el.remove();
    };
  }, []);

  return mounted ? <div id="portal-root" aria-hidden="true" /> : null;
}
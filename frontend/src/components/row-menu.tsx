"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode, Ref } from "react";
import { createPortal } from "react-dom";

type Coords = { left: number; top?: number; bottom?: number };

const MENU_WIDTH = 140;
const GAP = 4;
const VIEWPORT_MARGIN = 8;

export function useRowMenu(estimatedHeight: number) {
  const [coords, setCoords] = useState<Coords | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isOpen = coords !== null;

  const close = useCallback(() => setCoords(null), []);

  useEffect(() => {
    if (!isOpen) return;
    menuRef.current?.querySelector("button")?.focus({ preventScroll: true });
    function handleClickOutside(e: MouseEvent) {
      const t = e.target;
      if (!(t instanceof Node)) return;
      if (triggerRef.current?.contains(t)) return;
      if (menuRef.current?.contains(t)) return;
      close();
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [isOpen, close]);

  function toggle() {
    if (isOpen) {
      close();
      return;
    }
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const maxLeft = document.documentElement.clientWidth - MENU_WIDTH - VIEWPORT_MARGIN;
    const left = Math.max(VIEWPORT_MARGIN, Math.min(rect.left, maxLeft));
    const opensUpward = window.innerHeight - rect.bottom < estimatedHeight + VIEWPORT_MARGIN;
    setCoords(
      opensUpward
        ? { left, bottom: window.innerHeight - rect.top + GAP }
        : { left, top: rect.bottom + GAP },
    );
  }

  return { coords, triggerRef, menuRef, toggle, close };
}

interface RowMenuProps {
  coords: Coords | null;
  menuRef: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function RowMenu({ coords, menuRef, children }: RowMenuProps) {
  if (!coords) return null;
  return createPortal(
    <div
      ref={menuRef}
      style={{
        position: "fixed",
        ...coords,
        width: MENU_WIDTH,
        zIndex: 60,
        backgroundColor: "var(--color-bg-card)",
        boxShadow: "0 12px 32px -8px rgba(0,0,0,0.25), 0 4px 12px -2px rgba(0,0,0,0.12)",
      }}
      className="flex flex-col border border-border rounded-lg p-1"
    >
      {children}
    </div>,
    document.body,
  );
}

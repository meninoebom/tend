"use client";

import { useState } from "react";
import type { BucketType } from "@/lib/api-types";
import { RowMenu, useRowMenu } from "@/components/row-menu";
import { cn } from "@/lib/utils";

export const BUCKETS: { value: BucketType; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "soon", label: "Soon" },
  { value: "later", label: "Later" },
  { value: "someday", label: "Someday" },
];

const TOUCH_ROW_HEIGHT = 44;

interface MoveMenuProps {
  currentBucket: BucketType;
  onMove: (bucket: BucketType) => Promise<void>;
  className?: string;
}

export function MoveMenu({ currentBucket, onMove, className }: MoveMenuProps) {
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const { coords, triggerRef, menuRef, toggle, close } = useRowMenu(
    (BUCKETS.length + 1) * TOUCH_ROW_HEIGHT,
  );
  const isOpen = coords !== null;

  async function select(bucket: BucketType) {
    if (loading) return;
    setFailed(false);
    setLoading(true);
    try {
      await onMove(bucket);
      close();
    } catch (err) {
      console.error("Failed to move task:", err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        onClick={() => {
          setFailed(false);
          toggle();
        }}
        aria-expanded={isOpen}
        title="Move to Today, Soon, Later or Someday"
        className={cn(
          "shrink-0 items-center focus-visible:opacity-100! [@media(hover:none)]:min-h-[44px] text-text-muted hover:text-text-secondary text-xs",
          isOpen && "opacity-100! text-text-secondary",
          className,
        )}
      >
        Move
      </button>
      <RowMenu coords={coords} menuRef={menuRef}>
        {BUCKETS.map(({ value, label }) => {
          const isCurrent = value === currentBucket;
          return (
            <button
              key={value}
              onClick={() => (isCurrent ? close() : select(value))}
              disabled={loading}
              aria-current={isCurrent || undefined}
              className={cn(
                "flex items-center justify-between px-2 py-1.5 [@media(hover:none)]:min-h-[44px] rounded-md text-left text-xs transition-colors disabled:opacity-50",
                isCurrent
                  ? "bg-bg-hover text-text-muted"
                  : "text-text-secondary hover:bg-bg-hover hover:text-text-primary",
              )}
            >
              {label}
              {isCurrent && <span aria-hidden="true">✓</span>}
            </button>
          );
        })}
        {failed && (
          <p role="alert" className="px-2 py-1.5 text-xs text-accent-red">
            Couldn&apos;t move. Try again.
          </p>
        )}
      </RowMenu>
    </>
  );
}

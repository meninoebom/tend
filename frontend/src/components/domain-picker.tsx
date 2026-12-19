"use client";

import { useState, useEffect } from "react";
import type { Domain, DomainBrief } from "@/lib/api-types";
import { updateTask } from "@/lib/api";
import { RowMenu, useRowMenu } from "@/components/row-menu";
import { cn } from "@/lib/utils";

interface DomainPickerProps {
  taskId: string;
  currentDomain: DomainBrief | null;
  domains: Domain[];
  onMutate: () => void;
}

const ROW_HEIGHT = 28;
const MENU_PADDING = 8;

export function DomainPicker({ taskId, currentDomain, domains, onMutate }: DomainPickerProps) {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const { coords, triggerRef, menuRef, toggle, close } = useRowMenu(
    (domains.length + 1) * ROW_HEIGHT + MENU_PADDING,
  );

  // Close picker when domain changes externally (plan edge case #3)
  useEffect(() => {
    close();
  }, [currentDomain?.id, close]);

  // Auto-clear error state
  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(false), 2000);
    return () => clearTimeout(timer);
  }, [error]);

  async function selectDomain(domainId: string | null) {
    if (loading) return;
    if (domainId === (currentDomain?.id ?? null)) {
      close();
      return;
    }
    setError(false);
    setLoading(true);
    try {
      await updateTask(taskId, { domain_id: domainId });
      close();
      onMutate();
    } catch (err) {
      console.error("Failed to update domain:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        onClick={toggle}
        disabled={loading}
        className={cn(
          "shrink-0 h-5 w-5 rounded-full border flex items-center justify-center transition-colors",
          error
            ? "border-accent-red"
            : "border-border hover:border-text-secondary",
          loading && "opacity-50",
        )}
        aria-label={currentDomain ? `Domain: ${currentDomain.name}. Click to change` : "Set domain"}
        aria-expanded={coords !== null}
        title={currentDomain ? `${currentDomain.name} (click to change)` : "Set domain"}
      >
        {currentDomain ? (
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: currentDomain.color }}
          />
        ) : (
          <span className="text-text-muted text-[10px]">+</span>
        )}
      </button>
      <RowMenu coords={coords} menuRef={menuRef}>
        {domains.map((d) => (
          <button
            key={d.id}
            onClick={() => selectDomain(d.id)}
            disabled={loading}
            className={cn(
              "flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors",
              currentDomain?.id === d.id ? "bg-bg-hover" : "hover:bg-bg-hover",
            )}
            aria-label={`Set domain to ${d.name}`}
            title={d.name}
          >
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: d.color }}
            />
            <span className="text-xs text-text-secondary truncate">{d.name}</span>
          </button>
        ))}
        <button
          onClick={() => selectDomain(null)}
          disabled={loading}
          className={cn(
            "flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors",
            !currentDomain ? "bg-bg-hover" : "hover:bg-bg-hover",
          )}
          aria-label="Clear domain"
          title="None"
        >
          <span className="h-2.5 w-2.5 rounded-full border border-text-muted shrink-0" />
          <span className="text-xs text-text-muted">None</span>
        </button>
      </RowMenu>
    </>
  );
}

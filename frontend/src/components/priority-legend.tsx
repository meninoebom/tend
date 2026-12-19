"use client";

import type { LayoutMode } from "@/lib/api-types";

export function PriorityLegend({ layout }: { layout: LayoutMode | null }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-text-muted pt-4 border-t border-border/30">
      <span>Hover a task to see ! and ⚡ — click to mark important / urgent</span>
      <span className="text-red-400 shrink-0">! Important</span>
      <span className="text-amber-400 shrink-0">⚡ Urgent</span>
      <span className="flex items-center gap-1 shrink-0">
        <span className="inline-block w-2.5 h-2.5 bg-red-500/60 rounded-sm" />
        <span>both = do first</span>
      </span>
      {layout === "quadrant" && (
        <span>To change when: use Move, or drag a task onto a tab above</span>
      )}
    </div>
  );
}

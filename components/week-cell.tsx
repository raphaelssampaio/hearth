"use client";

import { IconCheck } from "@tabler/icons-react";
import type { DailyLog, WeeklySessionWithSubject } from "@/types";

interface WeekCellProps {
  session: WeeklySessionWithSubject;
  date: string;
  log: DailyLog | null;
  onToggle: () => void;
  optimisticStatus: string | null;
  isPending: boolean;
}

function shortName(name: string): string {
  // "Matemática (Trilha AoPS)" → "Matemática"
  return name.split(/[\s(]/)[0];
}

export function WeekCell({
  session,
  log: _log,
  onToggle,
  optimisticStatus,
  isPending,
}: WeekCellProps) {
  const status = optimisticStatus;
  const color = session.subject.color;

  const base =
    "relative flex flex-col justify-between min-h-[52px] rounded-lg p-2 cursor-pointer select-none transition-all duration-150 hover:scale-[1.02] border";

  let containerClass = base;
  let textClass = "text-[11px] font-medium leading-tight";

  if (status === "done") {
    containerClass += " bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800";
    textClass += " text-green-700 dark:text-green-300";
  } else if (status === "skipped") {
    containerClass += " bg-stone-100 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700";
    textClass += " text-stone-400 dark:text-stone-500 line-through";
  } else {
    containerClass += " bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800";
    textClass += " text-stone-600 dark:text-stone-300";
  }

  if (isPending) {
    containerClass += " opacity-60 cursor-wait";
  }

  return (
    <button
      onClick={onToggle}
      disabled={isPending}
      className={containerClass}
      style={{ borderLeftColor: color, borderLeftWidth: "3px" }}
    >
      <span className={textClass}>{shortName(session.subject.name)}</span>
      {status === "done" && (
        <IconCheck size={11} className="text-green-500 dark:text-green-400 self-end" />
      )}
    </button>
  );
}

"use client";

import { useState } from "react";
import { IconCheck, IconTrash } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { EditSessionDialog } from "@/components/edit-session-dialog";
import type { DailyLog, WeeklySessionWithSubject } from "@/types";

interface WeekCellProps {
  session: WeeklySessionWithSubject;
  date: string;
  log: DailyLog | null;
  onToggle: () => void;
  optimisticStatus: string | null;
  isPending: boolean;
  isEditing?: boolean;
  onDelete?: (id: string) => void;
}

function shortName(name: string): string {
  return name.split(/[\s(]/)[0];
}

export function WeekCell({
  session,
  log: _log,
  onToggle,
  optimisticStatus,
  isPending,
  isEditing = false,
  onDelete,
}: WeekCellProps) {
  const [confirming, setConfirming] = useState(false);

  const status = optimisticStatus;
  const color = session.subject.color;

  let bgClass = "";
  let textClass = "text-[11px] font-medium leading-tight";

  if (status === "done") {
    bgClass = "bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800";
    textClass += " text-green-700 dark:text-green-300";
  } else if (status === "skipped") {
    bgClass = "bg-stone-100 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700";
    textClass += " text-stone-400 dark:text-stone-500 line-through";
  } else {
    bgClass = "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800";
    textClass += " text-stone-600 dark:text-stone-300";
  }

  const containerClass = cn(
    "relative group min-h-[52px] rounded-lg border transition-all duration-150",
    bgClass,
    isPending && "opacity-60 cursor-wait",
    isEditing && "cursor-default",
    !isEditing && !isPending && "cursor-pointer hover:scale-[1.02]",
  );

  function handleContainerClick() {
    if (isEditing || isPending || confirming) return;
    onToggle();
  }

  return (
    <div
      className={containerClass}
      style={{ borderLeftColor: color, borderLeftWidth: "3px" }}
      onClick={handleContainerClick}
      role={!isEditing ? "button" : undefined}
      tabIndex={!isEditing ? 0 : undefined}
      onKeyDown={!isEditing ? (e) => e.key === "Enter" && onToggle() : undefined}
    >
      {/* Normal content */}
      {!confirming && (
        <div className="flex flex-col justify-between p-2 h-full min-h-[52px]">
          <span className={textClass}>{shortName(session.subject.name)}</span>
          {status === "done" && (
            <IconCheck
              size={11}
              className="text-green-500 dark:text-green-400 self-end mt-1"
            />
          )}
        </div>
      )}

      {/* Delete confirmation */}
      {confirming && (
        <div
          className="flex flex-col items-center justify-center min-h-[52px] p-1.5 gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-[10px] text-stone-500 dark:text-stone-400 font-medium">
            Excluir?
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                onDelete?.(session.id);
              }}
              className="text-[10px] font-semibold text-red-600 hover:text-red-700 px-1.5 py-0.5 rounded hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
            >
              Sim
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="text-[10px] text-stone-400 hover:text-stone-600 px-1.5 py-0.5 rounded hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              Não
            </button>
          </div>
        </div>
      )}

      {/* Edit mode action overlay */}
      {isEditing && !confirming && (
        <div
          className="absolute top-0.5 right-0.5 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <EditSessionDialog session={session} />
          <button
            type="button"
            className="w-5 h-5 flex items-center justify-center rounded bg-white/90 dark:bg-stone-800/90 shadow-sm text-stone-400 hover:text-red-500 transition-colors"
            aria-label="Excluir sessão"
            onClick={(e) => {
              e.stopPropagation();
              setConfirming(true);
            }}
          >
            <IconTrash size={10} />
          </button>
        </div>
      )}
    </div>
  );
}

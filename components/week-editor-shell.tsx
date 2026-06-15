"use client";

import { useState } from "react";
import { IconPencil, IconCheck } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { WeekGrid } from "@/components/week-grid";
import type { CurriculumPlanWithSubjects, DailyLog } from "@/types";

interface WeekEditorShellProps {
  plan: CurriculumPlanWithSubjects;
  logs: DailyLog[];
  childId: string;
  weekStart: string;
}

export function WeekEditorShell({
  plan,
  logs,
  childId,
  weekStart,
}: WeekEditorShellProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      {/* Edit toggle row */}
      <div className="flex items-center justify-end gap-3">
        {isEditing && (
          <span className="flex items-center gap-1 text-[10px] font-semibold text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/50 px-1.5 py-0.5 rounded-full">
            <IconPencil size={9} />
            Modo de edição ativo
          </span>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsEditing((v) => !v)}
          className={
            isEditing
              ? "gap-1.5 border-green-600 text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950"
              : "gap-1.5"
          }
        >
          {isEditing ? (
            <>
              <IconCheck size={14} />
              Concluir edição
            </>
          ) : (
            <>
              <IconPencil size={14} />
              Editar semana
            </>
          )}
        </Button>
      </div>

      <WeekGrid
        plan={plan}
        logs={logs}
        childId={childId}
        weekStart={weekStart}
        isEditing={isEditing}
      />
    </div>
  );
}

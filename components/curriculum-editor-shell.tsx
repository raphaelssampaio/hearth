"use client";

import { useOptimistic, useState, startTransition } from "react";
import Link from "next/link";
import {
  IconPencil,
  IconCheck,
  IconFileImport,
  IconLayoutGrid,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { CurriculumTabs } from "@/components/curriculum-tabs";
import { deleteCurriculumPlan } from "@/lib/actions/curriculum";
import { getInitials } from "@/lib/utils";
import type { Child } from "@/types";
import type { CurriculumPlanWithSubjects } from "@/types";

interface CurriculumEditorShellProps {
  child: Child;
  plans: CurriculumPlanWithSubjects[];
}

export function CurriculumEditorShell({ child, plans }: CurriculumEditorShellProps) {
  const [isEditing, setIsEditing] = useState(false);

  const [optimisticPlans, removePlan] = useOptimistic(
    plans,
    (state, id: string) => state.filter((p) => p.id !== id),
  );

  function handleDeletePlan(id: string) {
    startTransition(async () => {
      removePlan(id);
      await deleteCurriculumPlan(id);
    });
  }

  if (optimisticPlans.length === 0) {
    return (
      <>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-green-700 flex items-center justify-center shrink-0">
              <span className="text-white text-sm font-semibold">
                {getInitials(child.name)}
              </span>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                {child.name}
              </h2>
              <p className="text-xs text-stone-400">Currículo completo</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-950 flex items-center justify-center mb-4">
            <IconLayoutGrid size={24} className="text-green-600" />
          </div>
          <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
            Nenhum currículo importado
          </h2>
          <p className="text-xs text-stone-400 mb-6">
            Importe o arquivo Excel com o currículo de {child.name}
          </p>
          <Button asChild className="bg-green-700 hover:bg-green-800 gap-1.5">
            <Link href="/import">
              <IconFileImport size={16} />
              Importar currículo
            </Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-green-700 flex items-center justify-center shrink-0">
            <span className="text-white text-sm font-semibold">
              {getInitials(child.name)}
            </span>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-stone-800 dark:text-stone-100">
              {child.name}
            </h2>
            <div className="flex items-center gap-2">
              <p className="text-xs text-stone-400">
                Currículo completo · {optimisticPlans.length} séries
              </p>
              {isEditing && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/50 px-1.5 py-0.5 rounded-full">
                  <IconPencil size={9} />
                  Modo de edição ativo
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isEditing && (
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href="/import">
                <IconFileImport size={14} />
                Reimportar
              </Link>
            </Button>
          )}
          <Button
            variant={isEditing ? "outline" : "outline"}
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
                Editar currículo
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Tabs + plan cards */}
      <CurriculumTabs
        plans={optimisticPlans}
        isEditing={isEditing}
        onDeletePlan={handleDeletePlan}
      />
    </>
  );
}

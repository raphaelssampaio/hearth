"use client";

import { useOptimistic, useState, startTransition } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IconTrash, IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import type { Assessment } from "@/types";

const TYPE_LABELS: Record<string, string> = {
  annual: "Anual",
  quarterly: "Trimestral",
  informal: "Informal",
};

const TYPE_CLASSES: Record<string, string> = {
  annual:
    "bg-purple-50 text-purple-700 border border-purple-100 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-900",
  quarterly:
    "bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900",
  informal:
    "bg-stone-100 text-stone-600 border border-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:border-stone-700",
};

function gradeClasses(grade: number | undefined | null): string {
  if (grade == null)
    return "bg-stone-50 text-stone-400 border border-stone-200 dark:bg-stone-800 dark:text-stone-500 dark:border-stone-700";
  if (grade >= 9)
    return "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900";
  if (grade >= 7)
    return "bg-green-50 text-green-700 border border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-900";
  if (grade >= 5)
    return "bg-yellow-50 text-yellow-700 border border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-900";
  return "bg-red-50 text-red-700 border border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-900";
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("pt-BR");
}

interface AssessmentRowProps {
  assessment: Assessment;
  onDelete: (id: string) => void;
}

function AssessmentRow({ assessment, onDelete }: AssessmentRowProps) {
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);

  return (
    <div>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: assessment.subject?.color ?? "#a8a29e" }}
          />
          <span className="text-sm font-medium text-stone-700 dark:text-stone-200 truncate">
            {assessment.subject?.name ?? "—"}
          </span>
        </div>

        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
            TYPE_CLASSES[assessment.type] ?? TYPE_CLASSES.informal
          }`}
        >
          {TYPE_LABELS[assessment.type] ?? assessment.type}
        </span>

        <span className="text-xs text-stone-400 shrink-0 hidden sm:block">
          {formatDate(assessment.date)}
        </span>

        <span
          className={`text-sm font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${gradeClasses(assessment.grade)}`}
        >
          {assessment.grade != null ? assessment.grade.toFixed(1) : "—"}
        </span>

        {assessment.notes && (
          <button
            onClick={() => setExpanded((e) => !e)}
            className="text-stone-300 hover:text-stone-500 dark:text-stone-600 dark:hover:text-stone-400 shrink-0"
            aria-label="Mostrar observações"
          >
            {expanded ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
          </button>
        )}

        {confirming ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onDelete(assessment.id)}
              className="text-xs text-red-600 hover:text-red-700 font-medium"
            >
              Confirmar
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="text-xs text-stone-400 hover:text-stone-600"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="text-stone-300 hover:text-red-400 dark:text-stone-600 dark:hover:text-red-500 shrink-0"
            aria-label="Excluir avaliação"
          >
            <IconTrash size={15} />
          </button>
        )}
      </div>

      {expanded && assessment.notes && (
        <div className="px-4 pb-3 pt-1 text-xs text-stone-500 dark:text-stone-400 border-t border-stone-100 dark:border-stone-800">
          {assessment.notes}
        </div>
      )}
    </div>
  );
}

interface YearGroupProps {
  year: string;
  assessments: Assessment[];
  onDelete: (id: string) => void;
}

function YearGroup({ year, assessments, onDelete }: YearGroupProps) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-2 mb-2">
        <h3 className="text-sm font-semibold text-stone-700 dark:text-stone-200">
          {year}
        </h3>
        <span className="text-xs text-stone-400 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full">
          {assessments.length}
        </span>
      </div>
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden divide-y divide-stone-100 dark:divide-stone-800">
        {assessments.map((a, i) => (
          <div
            key={a.id}
            className={
              i % 2 === 1 ? "bg-stone-50/50 dark:bg-stone-800/20" : ""
            }
          >
            <AssessmentRow assessment={a} onDelete={onDelete} />
          </div>
        ))}
      </div>
    </div>
  );
}

interface AssessmentListProps {
  grouped: Record<string, Assessment[]>;
  deleteAssessment: (id: string) => Promise<void>;
}

export function AssessmentList({ grouped, deleteAssessment }: AssessmentListProps) {
  const allAssessments = Object.values(grouped).flat();

  const [optimistic, removeOptimistic] = useOptimistic(
    allAssessments,
    (state, id: string) => state.filter((a) => a.id !== id),
  );

  function handleDelete(id: string) {
    startTransition(async () => {
      removeOptimistic(id);
      await deleteAssessment(id);
    });
  }

  function buildGroups(type: string | null): Record<string, Assessment[]> {
    const filtered = type
      ? optimistic.filter((a) => a.type === type)
      : optimistic;
    const result: Record<string, Assessment[]> = {};
    for (const a of filtered) {
      const year = a.date.slice(0, 4);
      (result[year] ??= []).push(a);
    }
    return result;
  }

  function renderGroups(type: string | null) {
    const groups = buildGroups(type);
    const years = Object.keys(groups).sort((a, b) => b.localeCompare(a));
    if (years.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <p className="text-sm text-stone-400">Nenhuma avaliação nesta categoria</p>
        </div>
      );
    }
    return years.map((year) => (
      <YearGroup
        key={year}
        year={year}
        assessments={groups[year]}
        onDelete={handleDelete}
      />
    ));
  }

  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4">
      <h2 className="text-sm font-semibold text-stone-700 dark:text-stone-200 mb-4">
        Avaliações
      </h2>
      <Tabs defaultValue="all">
        <TabsList className="mb-4">
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="annual">Anual</TabsTrigger>
          <TabsTrigger value="quarterly">Trimestral</TabsTrigger>
          <TabsTrigger value="informal">Informal</TabsTrigger>
        </TabsList>
        <TabsContent value="all">{renderGroups(null)}</TabsContent>
        <TabsContent value="annual">{renderGroups("annual")}</TabsContent>
        <TabsContent value="quarterly">{renderGroups("quarterly")}</TabsContent>
        <TabsContent value="informal">{renderGroups("informal")}</TabsContent>
      </Tabs>
    </div>
  );
}

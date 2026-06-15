"use client";

import { useOptimistic, useState, startTransition, useTransition } from "react";
import {
  IconChevronDown,
  IconChevronUp,
  IconClock,
  IconTrash,
  IconGripVertical,
  IconLoader2,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { getGradeLabel, getPhaseLabel } from "@/lib/utils";
import { deleteSubject, updateCurriculumPlan, deleteCurriculumPlan } from "@/lib/actions/curriculum";
import { EditSubjectDialog } from "@/components/edit-subject-dialog";
import { AddSubjectDialog } from "@/components/add-subject-dialog";
import type { CurriculumPlanWithSubjects, SubjectWithSessions } from "@/types";

// ─── Subject card in edit mode ────────────────────────────────────────────────

interface SubjectCardProps {
  subject: SubjectWithSessions;
  isEditing: boolean;
  onDelete: (id: string) => void;
}

function SubjectCard({ subject, isEditing, onDelete }: SubjectCardProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div
      className={cn(
        "rounded-lg border p-3 transition-all",
        isEditing && "ring-1 ring-inset",
      )}
      style={{
        borderColor: subject.color + "44",
        background: subject.color + "0D",
        ...(isEditing ? { ringColor: subject.color + "66" } : {}),
      }}
    >
      <div className="flex items-start gap-1.5">
        {isEditing && (
          <IconGripVertical
            size={14}
            className="text-stone-300 dark:text-stone-600 mt-0.5 shrink-0 cursor-grab"
          />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ background: subject.color }}
            />
            <span className="text-xs font-semibold text-stone-800 dark:text-stone-100 flex-1 truncate">
              {subject.name}
            </span>

            {/* Edit mode actions */}
            {isEditing && (
              <div className={cn(
                "flex items-center gap-0.5 shrink-0 transition-opacity",
                confirming ? "opacity-100" : "opacity-0 group-hover/subject:opacity-100",
              )}>
                <EditSubjectDialog subject={subject} />
                {confirming ? (
                  <div className="flex items-center gap-1 ml-1">
                    <button
                      type="button"
                      onClick={() => onDelete(subject.id)}
                      className="text-[10px] text-red-600 hover:text-red-700 font-medium"
                    >
                      Sim
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirming(false)}
                      className="text-[10px] text-stone-400 hover:text-stone-600"
                    >
                      Não
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirming(true)}
                    className="w-6 h-6 flex items-center justify-center rounded text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                    aria-label="Excluir disciplina"
                  >
                    <IconTrash size={13} />
                  </button>
                )}
              </div>
            )}
          </div>

          {subject.materials && (
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed line-clamp-3 mb-2">
              {subject.materials}
            </p>
          )}
          {subject.weekly_sessions && subject.weekly_sessions.length > 0 && (
            <div className="flex items-center gap-1 text-[10px] text-stone-400">
              <IconClock size={10} />
              <span>
                {subject.weekly_sessions.length}×/sem ·{" "}
                {subject.weekly_sessions[0].duration_min}min
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Plan card ────────────────────────────────────────────────────────────────

interface CurriculumPlanCardProps {
  plan: CurriculumPlanWithSubjects;
  isEditing: boolean;
  onDeletePlan: (id: string) => void;
}

export function CurriculumPlanCard({
  plan,
  isEditing,
  onDeletePlan,
}: CurriculumPlanCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [confirmingPlan, setConfirmingPlan] = useState(false);
  const [schoolYear, setSchoolYear] = useState(plan.school_year);
  const [yearPending, startYearTransition] = useTransition();

  const [optimisticSubjects, removeSubject] = useOptimistic(
    plan.subjects,
    (state, id: string) => state.filter((s) => s.id !== id),
  );

  function handleDeleteSubject(id: string) {
    startTransition(async () => {
      removeSubject(id);
      await deleteSubject(id);
    });
  }

  function handleDeletePlan() {
    startTransition(async () => {
      onDeletePlan(plan.id);
      await deleteCurriculumPlan(plan.id);
    });
  }

  function handleYearChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = parseInt(e.target.value, 10);
    if (!isNaN(v)) setSchoolYear(v);
  }

  function handleYearBlur() {
    if (schoolYear === plan.school_year) return;
    startYearTransition(async () => {
      const fd = new FormData();
      fd.set("school_year", String(schoolYear));
      fd.set("phase", plan.phase);
      await updateCurriculumPlan(plan.id, fd);
    });
  }

  const totalSessions = optimisticSubjects.reduce(
    (sum, s) => sum + (s.weekly_sessions?.length ?? 0),
    0,
  );

  return (
    <div
      className={cn(
        "bg-white dark:bg-stone-900 border rounded-xl shadow-sm overflow-hidden transition-all",
        isEditing
          ? "border-dashed border-green-300 dark:border-green-700 bg-green-50/30 dark:bg-green-950/10"
          : "border-stone-200 dark:border-stone-800",
      )}
    >
      {/* Header */}
      <div className="flex items-center w-full px-5 py-4">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex-1 flex items-center gap-3 hover:opacity-80 transition-opacity text-left min-w-0"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                {getGradeLabel(plan.grade, schoolYear)}
              </span>
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 shrink-0">
                {getPhaseLabel(plan.phase)}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-stone-400">
              <span>{schoolYear}</span>
              <span>·</span>
              <span>{optimisticSubjects.length} disciplinas</span>
              <span>·</span>
              <span>{totalSessions} sessões/semana</span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 ml-3 shrink-0">
          {/* Edit mode controls */}
          {isEditing && (
            <div
              className="flex items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] text-stone-400 leading-none">Ano</span>
                <input
                  type="number"
                  value={schoolYear}
                  onChange={handleYearChange}
                  onBlur={handleYearBlur}
                  min={2020}
                  max={2050}
                  className="w-20 h-7 rounded border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-xs text-stone-700 dark:text-stone-200 px-2 focus:outline-none focus:ring-1 focus:ring-green-500"
                />
              </div>

              {yearPending && (
                <IconLoader2 size={14} className="text-stone-400 animate-spin" />
              )}

              {confirmingPlan ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleDeletePlan}
                    className="text-xs text-red-600 hover:text-red-700 font-medium"
                  >
                    Excluir
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingPlan(false)}
                    className="text-xs text-stone-400 hover:text-stone-600"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingPlan(true)}
                  className="w-7 h-7 flex items-center justify-center rounded-md text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                  aria-label="Excluir série"
                >
                  <IconTrash size={15} />
                </button>
              )}
            </div>
          )}

          {/* Subject color chips — hidden in edit mode */}
          {!isEditing && (
            <div className="hidden sm:flex items-center gap-1.5">
              {plan.subjects.slice(0, 6).map((s) => (
                <span
                  key={s.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
                  style={{ background: s.color + "22", color: s.color }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ background: s.color }}
                  />
                  {s.name.split(" ")[0]}
                </span>
              ))}
            </div>
          )}

          <button
            onClick={() => setExpanded((v) => !v)}
            className="p-1"
          >
            {expanded ? (
              <IconChevronUp size={16} className="text-stone-400" />
            ) : (
              <IconChevronDown size={16} className="text-stone-400" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded subjects */}
      {expanded && (
        <div className="border-t border-stone-100 dark:border-stone-800 px-5 py-4">
          <div
            className={cn(
              "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
              isEditing && "group/subject-grid",
            )}
          >
            {optimisticSubjects.map((subject) => (
              <div
                key={subject.id}
                className="group/subject"
              >
                <SubjectCard
                  subject={subject}
                  isEditing={isEditing}
                  onDelete={handleDeleteSubject}
                />
              </div>
            ))}
          </div>

          {/* Add subject button */}
          {isEditing && (
            <div className="mt-4 pt-3 border-t border-dashed border-green-200 dark:border-green-800">
              <AddSubjectDialog planId={plan.id} />
            </div>
          )}
        </div>
      )}

      {/* In edit mode: show add subject hint when collapsed */}
      {isEditing && !expanded && (
        <div
          className="px-5 py-2 border-t border-dashed border-green-100 dark:border-green-900 cursor-pointer"
          onClick={() => setExpanded(true)}
        >
          <span className="text-xs text-green-600 dark:text-green-400 opacity-70">
            Expandir para editar disciplinas
          </span>
        </div>
      )}
    </div>
  );
}

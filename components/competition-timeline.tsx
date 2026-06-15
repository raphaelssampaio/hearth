"use client";

import { useOptimistic, useState, startTransition } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  IconMath,
  IconCode,
  IconSwords,
  IconLanguage,
  IconDots,
  IconPencil,
  IconTrash,
  IconChevronDown,
  IconChevronUp,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import {
  CompetitionCategoryTabs,
  type CategoryFilter,
} from "@/components/competition-category-tabs";
import { CompetitionForm } from "@/components/add-competition-dialog";
import type { Competition } from "@/types";
import type { CompetitionFormState } from "@/lib/actions/competitions";

// ─── Category helpers ────────────────────────────────────────────────────────

type Category = Exclude<CategoryFilter, "Todas">;

function detectCategory(name: string): Category {
  const n = name.toLowerCase();
  if (n.includes("amc") || n.includes("aime") || n.includes("matemát") || n.includes("math"))
    return "Matemática";
  if (
    n.includes("usaco") ||
    n.includes("ap computer") ||
    n.includes("programação") ||
    n.includes("programming")
  )
    return "Programação";
  if (n.includes("judô") || n.includes("judo")) return "Judô";
  if (
    n.includes("sat") ||
    n.includes("ap english") ||
    n.includes("idiomas") ||
    n.includes("language")
  )
    return "Idiomas";
  return "Outros";
}

const CATEGORY_META: Record<
  Category,
  {
    Icon: React.ComponentType<{ size?: number; className?: string }>;
    iconClass: string;
    bgClass: string;
    dotClass: string;
  }
> = {
  Matemática: {
    Icon: IconMath,
    iconClass: "text-blue-600 dark:text-blue-400",
    bgClass: "bg-blue-50 dark:bg-blue-950",
    dotClass: "bg-blue-500",
  },
  Programação: {
    Icon: IconCode,
    iconClass: "text-purple-600 dark:text-purple-400",
    bgClass: "bg-purple-50 dark:bg-purple-950",
    dotClass: "bg-purple-500",
  },
  Judô: {
    Icon: IconSwords,
    iconClass: "text-orange-600 dark:text-orange-400",
    bgClass: "bg-orange-50 dark:bg-orange-950",
    dotClass: "bg-orange-500",
  },
  Idiomas: {
    Icon: IconLanguage,
    iconClass: "text-teal-600 dark:text-teal-400",
    bgClass: "bg-teal-50 dark:bg-teal-950",
    dotClass: "bg-teal-500",
  },
  Outros: {
    Icon: IconDots,
    iconClass: "text-stone-600 dark:text-stone-400",
    bgClass: "bg-stone-100 dark:bg-stone-800",
    dotClass: "bg-stone-400",
  },
};

// ─── Result badge ────────────────────────────────────────────────────────────

function resultBadgeClass(result: string): string {
  const r = result.toLowerCase();
  if (r.includes("1º") || r.includes("ouro") || r.includes("gold"))
    return "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-900";
  if (r.includes("2º") || r.includes("prata") || r.includes("silver"))
    return "bg-stone-50 text-stone-600 border-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:border-stone-700";
  if (r.includes("3º") || r.includes("bronze"))
    return "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-900";
  if (r.includes("aprovado") || r.includes("passed"))
    return "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-900";
  return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900";
}

function formatDate(dateStr: string): string {
  const raw = format(new Date(dateStr + "T12:00:00"), "d 'de' MMMM 'de' yyyy", {
    locale: ptBR,
  });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

// ─── Competition entry card ───────────────────────────────────────────────────

interface CompetitionEntryProps {
  competition: Competition;
  onDelete: (id: string) => void;
  updateCompetition: (
    id: string,
    state: CompetitionFormState,
    formData: FormData,
  ) => Promise<CompetitionFormState>;
}

function CompetitionEntry({
  competition,
  onDelete,
  updateCompetition,
}: CompetitionEntryProps) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [notesExpanded, setNotesExpanded] = useState(false);

  const category = detectCategory(competition.name);
  const meta = CATEGORY_META[category];

  if (editing) {
    return (
      <div className="bg-white dark:bg-stone-900 border border-green-200 dark:border-green-900 rounded-xl p-4 shadow-sm">
        <CompetitionForm
          action={updateCompetition.bind(null, competition.id)}
          defaults={competition}
          onSuccess={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="group bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm hover:border-stone-300 dark:hover:border-stone-700 transition-colors">
      <div className="flex items-start gap-3">
        {/* Category icon */}
        <div
          className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
            meta.bgClass,
          )}
        >
          <meta.Icon size={16} className={meta.iconClass} />
        </div>

        <div className="flex-1 min-w-0">
          {/* Name + actions */}
          <div className="flex items-start justify-between gap-2">
            <span className="text-sm font-semibold text-stone-800 dark:text-stone-100 leading-snug">
              {competition.name}
            </span>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <button
                onClick={() => {
                  setEditing(true);
                  setConfirming(false);
                }}
                className="w-7 h-7 flex items-center justify-center rounded-md text-stone-400 hover:text-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                aria-label="Editar"
              >
                <IconPencil size={14} />
              </button>
              {confirming ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onDelete(competition.id)}
                    className="text-xs text-red-600 hover:text-red-700 font-medium px-1"
                  >
                    Excluir
                  </button>
                  <button
                    onClick={() => setConfirming(false)}
                    className="text-xs text-stone-400 hover:text-stone-600 px-1"
                  >
                    Não
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirming(true)}
                  className="w-7 h-7 flex items-center justify-center rounded-md text-stone-400 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                  aria-label="Excluir"
                >
                  <IconTrash size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Date */}
          {competition.date && (
            <p className="text-xs text-stone-400 mt-0.5">
              {formatDate(competition.date)}
            </p>
          )}

          {/* Result badge */}
          {competition.result && (
            <span
              className={cn(
                "inline-block text-xs px-2 py-0.5 rounded-full border font-medium mt-2",
                resultBadgeClass(competition.result),
              )}
            >
              {competition.result}
            </span>
          )}

          {/* Notes */}
          {competition.notes && (
            <div className="mt-2">
              <button
                onClick={() => setNotesExpanded((e) => !e)}
                className="flex items-center gap-1 text-xs text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
              >
                {notesExpanded ? (
                  <IconChevronUp size={13} />
                ) : (
                  <IconChevronDown size={13} />
                )}
                {notesExpanded ? "Ocultar notas" : "Ver notas"}
              </button>
              {notesExpanded && (
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1.5 leading-relaxed">
                  {competition.notes}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Timeline ────────────────────────────────────────────────────────────────

interface CompetitionTimelineProps {
  competitions: Competition[];
  deleteCompetition: (id: string) => Promise<void>;
  updateCompetition: (
    id: string,
    state: CompetitionFormState,
    formData: FormData,
  ) => Promise<CompetitionFormState>;
}

function CompetitionTimeline({
  competitions,
  deleteCompetition,
  updateCompetition,
}: CompetitionTimelineProps) {
  const [optimistic, removeOptimistic] = useOptimistic(
    competitions,
    (state, id: string) => state.filter((c) => c.id !== id),
  );

  function handleDelete(id: string) {
    startTransition(async () => {
      removeOptimistic(id);
      await deleteCompetition(id);
    });
  }

  if (optimistic.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm text-stone-400">
          Nenhuma competição nesta categoria
        </p>
      </div>
    );
  }

  // Group by year
  const yearMap = new Map<string, Competition[]>();
  for (const c of optimistic) {
    const year = c.date?.slice(0, 4) ?? "—";
    (yearMap.get(year) ?? yearMap.set(year, []).get(year))!.push(c);
  }
  const years = Array.from(yearMap.keys()).sort((a, b) => b.localeCompare(a));

  return (
    <div className="flex flex-col gap-2">
      {years.map((year) => (
        <div key={year}>
          <h3 className="text-lg font-semibold text-stone-700 dark:text-stone-200 mt-8 mb-4 first:mt-0">
            {year}
          </h3>
          <div className="relative pl-6">
            <div className="absolute left-2 top-1 bottom-5 w-0.5 bg-green-200 dark:bg-green-900 rounded-full" />
            <div className="flex flex-col gap-3">
              {yearMap.get(year)!.map((comp) => {
                const cat = detectCategory(comp.name);
                const dot = CATEGORY_META[cat].dotClass;
                return (
                  <div key={comp.id} className="relative">
                    <div
                      className={cn(
                        "absolute -left-4 top-5 w-2.5 h-2.5 rounded-full ring-2 ring-stone-50 dark:ring-stone-950",
                        dot,
                      )}
                    />
                    <CompetitionEntry
                      competition={comp}
                      onDelete={handleDelete}
                      updateCompetition={updateCompetition}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Container (manages category state) ──────────────────────────────────────

interface CompetitionsViewProps {
  competitions: Competition[];
  deleteCompetition: (id: string) => Promise<void>;
  updateCompetition: (
    id: string,
    state: CompetitionFormState,
    formData: FormData,
  ) => Promise<CompetitionFormState>;
}

export function CompetitionsView({
  competitions,
  deleteCompetition,
  updateCompetition,
}: CompetitionsViewProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("Todas");

  // Compute counts per category
  const counts: Partial<Record<CategoryFilter, number>> = {
    Todas: competitions.length,
  };
  for (const c of competitions) {
    const cat = detectCategory(c.name);
    counts[cat] = (counts[cat] ?? 0) + 1;
  }

  const filtered =
    activeCategory === "Todas"
      ? competitions
      : competitions.filter(
          (c) => detectCategory(c.name) === activeCategory,
        );

  return (
    <div className="flex flex-col gap-4">
      <CompetitionCategoryTabs
        active={activeCategory}
        counts={counts}
        onChange={setActiveCategory}
      />
      <CompetitionTimeline
        competitions={filtered}
        deleteCompetition={deleteCompetition}
        updateCompetition={updateCompetition}
      />
    </div>
  );
}

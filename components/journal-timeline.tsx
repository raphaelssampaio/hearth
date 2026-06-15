"use client";

import { useOptimistic, useState, startTransition } from "react";
import {
  format,
  formatDistanceToNow,
  differenceInCalendarDays,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { IconPencil, IconTrash } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { JournalSearch } from "@/components/journal-search";
import { JournalEntryForm } from "@/components/journal-entry-form";
import type { JournalEntry } from "@/types";
import type { JournalFormState } from "@/lib/actions/journal";

function daysAgoLabel(dateStr: string): string {
  const diff = differenceInCalendarDays(
    new Date(),
    new Date(dateStr + "T12:00:00"),
  );
  if (diff === 0) return "hoje";
  if (diff === 1) return "ontem";
  if (diff < 7) return `há ${diff} dias`;
  if (diff < 14) return "há 1 semana";
  if (diff < 30) return `há ${Math.floor(diff / 7)} semanas`;
  return formatDistanceToNow(new Date(dateStr + "T12:00:00"), {
    addSuffix: true,
    locale: ptBR,
  });
}

function formatEntryDate(dateStr: string): string {
  const raw = format(
    new Date(dateStr + "T12:00:00"),
    "EEEE, d 'de' MMMM 'de' yyyy",
    { locale: ptBR },
  );
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function formatMonthLabel(dateStr: string): string {
  const raw = format(new Date(dateStr + "T12:00:00"), "MMMM yyyy", {
    locale: ptBR,
  });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function isRecent(dateStr: string): boolean {
  return differenceInCalendarDays(new Date(), new Date(dateStr + "T12:00:00")) <= 30;
}

interface EntryCardProps {
  entry: JournalEntry;
  onDelete: (id: string) => void;
  updateJournalEntry: (
    id: string,
    state: JournalFormState,
    formData: FormData,
  ) => Promise<JournalFormState>;
}

function EntryCard({ entry, onDelete, updateJournalEntry }: EntryCardProps) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  if (editing) {
    return (
      <div className="bg-white dark:bg-stone-900 border border-green-200 dark:border-green-900 rounded-xl p-4 shadow-sm">
        <JournalEntryForm
          action={updateJournalEntry.bind(null, entry.id)}
          defaultDate={entry.date}
          defaultContent={entry.content}
          autoFocus
          onSuccess={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="group bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm hover:border-stone-300 dark:hover:border-stone-700 transition-colors">
      {/* Top row */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-sm font-medium text-stone-700 dark:text-stone-200">
            {formatEntryDate(entry.date)}
          </span>
          <span className="text-xs text-stone-400">{daysAgoLabel(entry.date)}</span>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => {
              setEditing(true);
              setConfirming(false);
            }}
            className="w-7 h-7 flex items-center justify-center rounded-md text-stone-400 hover:text-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            aria-label="Editar entrada"
          >
            <IconPencil size={14} />
          </button>
          {confirming ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onDelete(entry.id)}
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
              aria-label="Excluir entrada"
            >
              <IconTrash size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed whitespace-pre-wrap">
        {entry.content}
      </p>
    </div>
  );
}

interface JournalTimelineProps {
  entries: JournalEntry[];
  searchQuery: string;
  deleteJournalEntry: (id: string) => Promise<void>;
  updateJournalEntry: (
    id: string,
    state: JournalFormState,
    formData: FormData,
  ) => Promise<JournalFormState>;
}

function JournalTimeline({
  entries,
  searchQuery,
  deleteJournalEntry,
  updateJournalEntry,
}: JournalTimelineProps) {
  const [optimistic, removeOptimistic] = useOptimistic(
    entries,
    (state, id: string) => state.filter((e) => e.id !== id),
  );

  function handleDelete(id: string) {
    startTransition(async () => {
      removeOptimistic(id);
      await deleteJournalEntry(id);
    });
  }

  const filtered = searchQuery
    ? optimistic.filter((e) =>
        e.content.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : optimistic;

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm text-stone-400">
          {searchQuery
            ? `Nenhuma entrada encontrada para "${searchQuery}"`
            : "Nenhuma entrada ainda"}
        </p>
      </div>
    );
  }

  // Group by month
  const monthMap = new Map<string, { label: string; entries: JournalEntry[] }>();
  for (const entry of filtered) {
    const key = entry.date.slice(0, 7); // "2027-01"
    if (!monthMap.has(key)) {
      monthMap.set(key, { label: formatMonthLabel(entry.date), entries: [] });
    }
    monthMap.get(key)!.entries.push(entry);
  }
  const months = Array.from(monthMap.entries()).sort((a, b) =>
    b[0].localeCompare(a[0]),
  );

  return (
    <div className="flex flex-col gap-8">
      {months.map(([key, { label, entries: monthEntries }]) => (
        <div key={key}>
          {/* Month header */}
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-sm font-semibold text-stone-700 dark:text-stone-200 whitespace-nowrap">
              {label}
            </h3>
            <span className="text-xs text-stone-400">
              · {monthEntries.length}{" "}
              {monthEntries.length === 1 ? "entrada" : "entradas"}
            </span>
            <div className="flex-1 h-px bg-stone-100 dark:bg-stone-800" />
          </div>

          {/* Timeline entries */}
          <div className="relative pl-6">
            {/* Vertical line */}
            <div className="absolute left-2 top-1 bottom-5 w-0.5 bg-green-200 dark:bg-green-900 rounded-full" />

            <div className="flex flex-col gap-4">
              {monthEntries.map((entry) => (
                <div key={entry.id} className="relative">
                  {/* Timeline dot */}
                  <div
                    className={cn(
                      "absolute -left-4 top-5 w-2.5 h-2.5 rounded-full ring-2 ring-stone-50 dark:ring-stone-950",
                      isRecent(entry.date)
                        ? "bg-green-600 dark:bg-green-500"
                        : "bg-stone-300 dark:bg-stone-600",
                    )}
                  />
                  <EntryCard
                    entry={entry}
                    onDelete={handleDelete}
                    updateJournalEntry={updateJournalEntry}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface JournalContainerProps {
  entries: JournalEntry[];
  deleteJournalEntry: (id: string) => Promise<void>;
  updateJournalEntry: (
    id: string,
    state: JournalFormState,
    formData: FormData,
  ) => Promise<JournalFormState>;
}

export function JournalContainer({
  entries,
  deleteJournalEntry,
  updateJournalEntry,
}: JournalContainerProps) {
  const [query, setQuery] = useState("");

  return (
    <div className="flex flex-col gap-6">
      <JournalSearch onSearch={setQuery} />
      <JournalTimeline
        entries={entries}
        searchQuery={query}
        deleteJournalEntry={deleteJournalEntry}
        updateJournalEntry={updateJournalEntry}
      />
    </div>
  );
}

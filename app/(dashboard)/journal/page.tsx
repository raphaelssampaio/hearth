import { Suspense } from "react";
import { IconNotebook } from "@tabler/icons-react";
import { requireActiveChild } from "@/lib/get-active-child";
import {
  getJournalEntries,
  createJournalEntry,
  updateJournalEntry,
  deleteJournalEntry,
} from "@/lib/actions/journal";
import { AddJournalEntryDialog } from "@/components/journal-entry-form";
import { JournalContainer } from "@/components/journal-timeline";

async function JournalContent({ childId }: { childId: string }) {
  const entries = await getJournalEntries(childId);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
            Diário de Aprendizado
          </h1>
          <p className="text-sm text-stone-400 mt-0.5">
            Registre momentos, descobertas e anotações
          </p>
        </div>
        <AddJournalEntryDialog
          childId={childId}
          createJournalEntry={createJournalEntry}
        />
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950 flex items-center justify-center mb-4">
            <IconNotebook
              size={28}
              className="text-amber-600 dark:text-amber-400"
            />
          </div>
          <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
            Nenhuma entrada ainda
          </h2>
          <p className="text-xs text-stone-400 mb-6 max-w-xs">
            Comece registrando o primeiro momento especial
          </p>
          <AddJournalEntryDialog
            childId={childId}
            createJournalEntry={createJournalEntry}
          />
        </div>
      ) : (
        <JournalContainer
          entries={entries}
          deleteJournalEntry={deleteJournalEntry}
          updateJournalEntry={updateJournalEntry}
        />
      )}
    </div>
  );
}

function JournalSkeleton() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col gap-1.5">
          <div className="h-7 w-52 rounded-lg bg-stone-200 dark:bg-stone-800 animate-pulse" />
          <div className="h-4 w-64 rounded bg-stone-100 dark:bg-stone-800 animate-pulse" />
        </div>
        <div className="h-9 w-32 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse" />
      </div>
      <div className="h-9 w-full rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse mb-6" />
      <div className="flex flex-col gap-4 pl-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 animate-pulse"
            style={{ height: `${100 + i * 32}px` }}
          />
        ))}
      </div>
    </div>
  );
}

export default async function JournalPage() {
  const child = await requireActiveChild();

  return (
    <Suspense fallback={<JournalSkeleton />}>
      <JournalContent childId={child.id} />
    </Suspense>
  );
}

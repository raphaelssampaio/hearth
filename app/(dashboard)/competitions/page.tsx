import { Suspense } from "react";
import { IconTrophy } from "@tabler/icons-react";
import { requireActiveChild } from "@/lib/get-active-child";
import {
  getCompetitions,
  createCompetition,
  updateCompetition,
  deleteCompetition,
} from "@/lib/actions/competitions";
import { AddCompetitionDialog } from "@/components/add-competition-dialog";
import { CompetitionsView } from "@/components/competition-timeline";
import type { Competition } from "@/types";

function calcStats(competitions: Competition[]) {
  const thisYear = new Date().getFullYear().toString();
  const thisYearCount = competitions.filter((c) =>
    c.date?.startsWith(thisYear),
  ).length;
  const withResult = competitions.filter(
    (c) => c.result?.trim(),
  ).length;
  return { total: competitions.length, thisYearCount, withResult };
}

async function CompetitionsContent({ childId }: { childId: string }) {
  const competitions = await getCompetitions(childId);
  const { total, thisYearCount, withResult } = calcStats(competitions);

  const statCards = [
    { label: "Total de participações", value: String(total) },
    { label: `Este ano (${new Date().getFullYear()})`, value: String(thisYearCount) },
    { label: "Com resultado registrado", value: String(withResult) },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
            Competições
          </h1>
          <p className="text-sm text-stone-400 mt-0.5">
            Olimpíadas, exames e competições
          </p>
        </div>
        <AddCompetitionDialog
          childId={childId}
          createCompetition={createCompetition}
        />
      </div>

      {competitions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-2xl bg-yellow-50 dark:bg-yellow-950 flex items-center justify-center mb-4">
            <IconTrophy
              size={28}
              className="text-yellow-600 dark:text-yellow-400"
            />
          </div>
          <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
            Nenhuma competição registrada
          </h2>
          <p className="text-xs text-stone-400 mb-6 max-w-xs">
            Registre a primeira participação em olimpíadas ou exames
          </p>
          <AddCompetitionDialog
            childId={childId}
            createCompetition={createCompetition}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {statCards.map((card) => (
              <div
                key={card.label}
                className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm"
              >
                <p className="text-xs text-stone-400 mb-1">{card.label}</p>
                <p className="text-2xl font-semibold text-stone-800 dark:text-stone-100">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Category tabs + timeline */}
          <CompetitionsView
            competitions={competitions}
            deleteCompetition={deleteCompetition}
            updateCompetition={updateCompetition}
          />
        </div>
      )}
    </div>
  );
}

function CompetitionsSkeleton() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col gap-1.5">
          <div className="h-7 w-32 rounded-lg bg-stone-200 dark:bg-stone-800 animate-pulse" />
          <div className="h-4 w-52 rounded bg-stone-100 dark:bg-stone-800 animate-pulse" />
        </div>
        <div className="h-9 w-28 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 h-20 animate-pulse"
          />
        ))}
      </div>
      <div className="h-10 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse mb-6" />
      <div className="flex flex-col gap-3 pl-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 h-20 animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}

export default async function CompetitionsPage() {
  const child = await requireActiveChild();

  return (
    <Suspense fallback={<CompetitionsSkeleton />}>
      <CompetitionsContent childId={child.id} />
    </Suspense>
  );
}

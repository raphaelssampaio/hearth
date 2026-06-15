import { Suspense } from "react";
import Link from "next/link";
import { IconCalendarWeek, IconFileImport } from "@tabler/icons-react";
import { getChildren } from "@/lib/actions/children";
import { getCurrentPlan, getWeekLogs } from "@/lib/actions/week";
import { getWeekRange } from "@/lib/utils";
import { WeekGrid } from "@/components/week-grid";
import { Button } from "@/components/ui/button";

interface WeekPageProps {
  searchParams: Promise<{ week?: string }>;
}

async function WeekContent({ weekStart }: { weekStart: string }) {
  const children = await getChildren();
  const firstChild = children[0];

  if (!firstChild) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-12 h-12 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-4">
          <IconCalendarWeek size={24} className="text-stone-400" />
        </div>
        <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
          Nenhum filho cadastrado
        </h2>
        <p className="text-xs text-stone-400 mb-6">
          Cadastre um filho para visualizar a semana
        </p>
        <Button asChild className="bg-green-700 hover:bg-green-800">
          <Link href="/">Ir para início</Link>
        </Button>
      </div>
    );
  }

  const plan = await getCurrentPlan(firstChild.id);

  if (!plan) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-950 flex items-center justify-center mb-4">
          <IconCalendarWeek size={24} className="text-green-600" />
        </div>
        <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
          Nenhum currículo ativo
        </h2>
        <p className="text-xs text-stone-400 mb-6">
          Importe o currículo de {firstChild.name} para ver a semana
        </p>
        <Button asChild className="bg-green-700 hover:bg-green-800 gap-1.5">
          <Link href="/import">
            <IconFileImport size={16} />
            Importar currículo
          </Link>
        </Button>
      </div>
    );
  }

  const logs = await getWeekLogs(firstChild.id, weekStart);

  return (
    <WeekGrid
      plan={plan}
      logs={logs}
      childId={firstChild.id}
      weekStart={weekStart}
    />
  );
}

function WeekSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="h-8 w-72 mx-auto rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse" />
      <div className="h-12 rounded-xl bg-stone-100 dark:bg-stone-800 animate-pulse" />
      <div className="flex flex-col gap-1.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="grid grid-cols-[72px_repeat(5,1fr)] gap-1.5"
          >
            <div className="h-14 rounded bg-stone-50 dark:bg-stone-900 animate-pulse" />
            {Array.from({ length: 5 }).map((_, j) => (
              <div
                key={j}
                className="h-14 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function WeekPage({ searchParams }: WeekPageProps) {
  const { week } = await searchParams;

  const refDate = week ? new Date(week + "T12:00:00") : new Date();
  const { start } = getWeekRange(refDate);
  const weekStart = start.toISOString().split("T")[0];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
          Semana
        </h1>
        <p className="text-sm text-stone-400 mt-0.5">
          Acompanhe as sessões de estudo desta semana
        </p>
      </div>

      <Suspense fallback={<WeekSkeleton />}>
        <WeekContent weekStart={weekStart} />
      </Suspense>
    </div>
  );
}

import { Suspense } from "react";
import { requireActiveChild } from "@/lib/get-active-child";
import { ReportGenerator } from "@/components/report-generator";

async function ReportContent({ childId }: { childId: string }) {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
          Relatório PDF
        </h1>
        <p className="text-sm text-stone-400 mt-0.5">
          Gere um relatório trimestral completo em PDF
        </p>
      </div>
      <ReportGenerator childId={childId} />
    </div>
  );
}

function ReportSkeleton() {
  return (
    <div>
      <div className="flex flex-col gap-1.5 mb-6">
        <div className="h-7 w-36 rounded-lg bg-stone-200 dark:bg-stone-800 animate-pulse" />
        <div className="h-4 w-64 rounded bg-stone-100 dark:bg-stone-800 animate-pulse" />
      </div>
      <div className="max-w-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-sm space-y-4">
        <div className="h-5 w-40 rounded bg-stone-100 dark:bg-stone-800 animate-pulse" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-10 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse" />
          <div className="h-10 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse" />
        </div>
        <div className="h-10 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse" />
      </div>
    </div>
  );
}

export default async function ReportPage() {
  const child = await requireActiveChild();

  return (
    <Suspense fallback={<ReportSkeleton />}>
      <ReportContent childId={child.id} />
    </Suspense>
  );
}

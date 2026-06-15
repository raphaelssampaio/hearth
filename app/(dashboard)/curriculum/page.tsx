import { Suspense } from "react";
import { requireActiveChild } from "@/lib/get-active-child";
import { getCurriculumPlans } from "@/lib/actions/curriculum";
import { CurriculumEditorShell } from "@/components/curriculum-editor-shell";

async function CurriculumContent() {
  const child = await requireActiveChild();
  const plans = await getCurriculumPlans(child.id);

  return <CurriculumEditorShell child={child} plans={plans} />;
}

function CurriculumSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl h-20 animate-pulse"
        />
      ))}
    </div>
  );
}

export default function CurriculumPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
          Currículo
        </h1>
        <p className="text-sm text-stone-400 mt-0.5">
          Planejamento por série e disciplina
        </p>
      </div>

      <Suspense fallback={<CurriculumSkeleton />}>
        <CurriculumContent />
      </Suspense>
    </div>
  );
}

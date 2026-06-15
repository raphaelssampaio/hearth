import Link from "next/link";
import { Suspense } from "react";
import { IconLayoutGrid, IconFileImport } from "@tabler/icons-react";
import { getChildren } from "@/lib/actions/children";
import { getCurriculumPlans } from "@/lib/actions/curriculum";
import { CurriculumTabs } from "@/components/curriculum-tabs";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils";

async function CurriculumContent() {
  const children = await getChildren();
  const firstChild = children[0];

  if (!firstChild) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-12 h-12 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-4">
          <IconLayoutGrid size={24} className="text-stone-400" />
        </div>
        <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
          Nenhum filho cadastrado
        </h2>
        <p className="text-xs text-stone-400 mb-6">
          Cadastre um filho para gerenciar o currículo
        </p>
        <Button asChild className="bg-green-700 hover:bg-green-800">
          <Link href="/">Ir para início</Link>
        </Button>
      </div>
    );
  }

  const plans = await getCurriculumPlans(firstChild.id);

  if (plans.length === 0) {
    return (
      <>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-green-700 flex items-center justify-center shrink-0">
              <span className="text-white text-sm font-semibold">
                {getInitials(firstChild.name)}
              </span>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                {firstChild.name}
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
            Importe o arquivo Excel com o currículo de {firstChild.name}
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
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-green-700 flex items-center justify-center shrink-0">
            <span className="text-white text-sm font-semibold">
              {getInitials(firstChild.name)}
            </span>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-stone-800 dark:text-stone-100">
              {firstChild.name}
            </h2>
            <p className="text-xs text-stone-400">
              Currículo completo · {plans.length} séries
            </p>
          </div>
        </div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="gap-1.5"
        >
          <Link href="/import">
            <IconFileImport size={14} />
            Reimportar
          </Link>
        </Button>
      </div>

      <CurriculumTabs plans={plans} />
    </>
  );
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

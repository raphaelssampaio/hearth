import { Suspense } from "react";
import { IconLeaf } from "@tabler/icons-react";
import { getChildren, createChild, deleteChild } from "@/lib/actions/children";
import { AddChildDialog } from "@/components/add-child-dialog";
import { ChildrenGrid } from "@/components/children-grid";

async function ChildrenList() {
  const children = await getChildren();

  if (children.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-950 flex items-center justify-center mb-4">
          <IconLeaf size={24} className="text-green-600" />
        </div>
        <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
          Nenhum filho cadastrado ainda
        </h2>
        <p className="text-xs text-stone-400 mb-6">
          Adicione o primeiro filho para começar
        </p>
        <AddChildDialog createChild={createChild} />
      </div>
    );
  }

  return <ChildrenGrid deleteChild={deleteChild}>{children}</ChildrenGrid>;
}

function ChildrenSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-5 h-32 animate-pulse"
        />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
            Filhos
          </h1>
          <p className="text-sm text-stone-400 mt-0.5">
            Gerencie o currículo de cada filho
          </p>
        </div>
        <AddChildDialog createChild={createChild} />
      </div>

      <Suspense fallback={<ChildrenSkeleton />}>
        <ChildrenList />
      </Suspense>
    </div>
  );
}

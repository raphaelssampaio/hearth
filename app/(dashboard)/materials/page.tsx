import { Suspense } from "react";
import Link from "next/link";
import { differenceInDays } from "date-fns";
import { IconPackage } from "@tabler/icons-react";
import { requireActiveChild } from "@/lib/get-active-child";
import {
  getMaterials,
  createMaterial,
  deleteMaterial,
  updateMaterialStatus,
} from "@/lib/actions/materials";
import { AddMaterialDialog } from "@/components/add-material-dialog";
import { MaterialsList } from "@/components/materials-list";
import { RenewalAlert } from "@/components/renewal-alert";
import { Button } from "@/components/ui/button";
import type { Material } from "@/types";

type TabValue = "all" | "active" | "planned" | "completed";

interface MaterialsPageProps {
  searchParams: Promise<{ tab?: string }>;
}

function calcStats(materials: Material[]) {
  const today = new Date();
  const active = materials.filter((m) => m.status === "active");

  const monthlySubscriptionCost = active
    .filter((m) => m.type === "subscription")
    .reduce((sum, m) => sum + (m.cost_usd ?? 0), 0);

  const renewingSoon = materials.filter((m) => {
    if (!m.renewal_date) return false;
    const days = differenceInDays(
      new Date(m.renewal_date + "T12:00:00"),
      today,
    );
    return days >= 0 && days <= 30;
  });

  return {
    activeCount: active.length,
    monthlySubscriptionCost,
    renewingSoonCount: renewingSoon.length,
    annualCost: monthlySubscriptionCost * 12,
  };
}

function filterByTab(materials: Material[], tab: TabValue): Material[] {
  if (tab === "all") return materials;
  return materials.filter((m) => m.status === tab);
}

async function MaterialsContent({
  childId,
  tab,
}: {
  childId: string;
  tab: TabValue;
}) {
  const materials = await getMaterials(childId);
  const stats = calcStats(materials);
  const filtered = filterByTab(materials, tab);

  const statCards = [
    {
      label: "Materiais ativos",
      value: String(stats.activeCount),
      sub:
        stats.monthlySubscriptionCost > 0
          ? `$${stats.monthlySubscriptionCost.toFixed(2)}/mês em assinaturas`
          : "Sem assinaturas ativas",
    },
    {
      label: "Renovações (30 dias)",
      value: String(stats.renewingSoonCount),
      sub: stats.renewingSoonCount > 0 ? "Verificar datas" : "Nenhuma prevista",
    },
    {
      label: "Custo anual estimado",
      value:
        stats.annualCost > 0 ? `$${stats.annualCost.toFixed(2)}` : "—",
      sub: "Baseado em assinaturas ativas",
    },
  ];

  const tabs: { value: TabValue; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "active", label: "Ativos" },
    { value: "planned", label: "Planejados" },
    { value: "completed", label: "Concluídos" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
            Materiais
          </h1>
          <p className="text-sm text-stone-400 mt-0.5">
            Assinaturas e recursos do currículo
          </p>
        </div>
        <AddMaterialDialog childId={childId} createMaterial={createMaterial} />
      </div>

      <RenewalAlert materials={materials} />

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm"
          >
            <p className="text-xs text-stone-400 mb-1">{card.label}</p>
            <p className="text-2xl font-semibold text-stone-800 dark:text-stone-100">
              {card.value}
            </p>
            <p className="text-xs text-stone-400 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-4 flex-wrap">
        {tabs.map((t) => (
          <Link
            key={t.value}
            href={t.value === "all" ? "/materials" : `/materials?tab=${t.value}`}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              tab === t.value
                ? "bg-stone-800 dark:bg-stone-100 text-white dark:text-stone-900"
                : "bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {/* Materials list or empty state */}
      {materials.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950 flex items-center justify-center mb-4">
            <IconPackage size={24} className="text-purple-600 dark:text-purple-400" />
          </div>
          <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
            Nenhum material cadastrado
          </h2>
          <p className="text-xs text-stone-400 mb-6">
            Adicione assinaturas, livros e recursos gratuitos do currículo
          </p>
          <AddMaterialDialog childId={childId} createMaterial={createMaterial} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-sm text-stone-400">
            Nenhum material nesta categoria
          </p>
        </div>
      ) : (
        <MaterialsList
          materials={filtered}
          deleteMaterial={deleteMaterial}
          updateMaterialStatus={updateMaterialStatus}
        />
      )}
    </div>
  );
}

function MaterialsSkeleton() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col gap-1.5">
          <div className="h-7 w-28 rounded-lg bg-stone-200 dark:bg-stone-800 animate-pulse" />
          <div className="h-4 w-56 rounded bg-stone-100 dark:bg-stone-800 animate-pulse" />
        </div>
        <div className="h-9 w-40 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 h-24 animate-pulse"
          />
        ))}
      </div>
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl h-48 animate-pulse" />
    </div>
  );
}

export default async function MaterialsPage({ searchParams }: MaterialsPageProps) {
  const child = await requireActiveChild();

  const { tab: tabParam } = await searchParams;
  const tab: TabValue =
    tabParam === "active" || tabParam === "planned" || tabParam === "completed"
      ? tabParam
      : "all";

  return (
    <Suspense fallback={<MaterialsSkeleton />}>
      <MaterialsContent childId={child.id} tab={tab} />
    </Suspense>
  );
}

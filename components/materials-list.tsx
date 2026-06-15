"use client";

import { useOptimistic, useState, startTransition } from "react";
import { differenceInDays } from "date-fns";
import {
  IconRefresh,
  IconBook,
  IconHeart,
  IconExternalLink,
  IconTrash,
  IconCircleCheck,
  IconClock,
  IconPlayerPlay,
} from "@tabler/icons-react";
import type { Material } from "@/types";

const TYPE_LABELS: Record<string, string> = {
  subscription: "Assinaturas",
  book: "Livros",
  free: "Gratuitos",
};

const TYPE_ORDER = ["subscription", "book", "free"];

const STATUS_CYCLE: Record<string, Material["status"]> = {
  planned: "active",
  active: "completed",
  completed: "planned",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Ativo",
  planned: "Planejado",
  completed: "Concluído",
};

const STATUS_CLASSES: Record<string, string> = {
  active:
    "bg-green-50 text-green-700 border border-green-100 dark:bg-green-950 dark:text-green-300 dark:border-green-900",
  planned:
    "bg-stone-100 text-stone-600 border border-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:border-stone-700",
  completed:
    "bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900",
};

function TypeIcon({ type }: { type: string | undefined }) {
  const cls = "shrink-0";
  if (type === "subscription")
    return (
      <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950 flex items-center justify-center shrink-0">
        <IconRefresh size={16} className="text-purple-600 dark:text-purple-400" />
      </div>
    );
  if (type === "book")
    return (
      <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950 flex items-center justify-center shrink-0">
        <IconBook size={16} className="text-blue-600 dark:text-blue-400" />
      </div>
    );
  return (
    <div className={`w-8 h-8 rounded-lg bg-green-50 dark:bg-green-950 flex items-center justify-center ${cls}`}>
      <IconHeart size={16} className="text-green-600 dark:text-green-400" />
    </div>
  );
}

function StatusToggleIcon({ status }: { status: string }) {
  if (status === "active")
    return <IconCircleCheck size={15} className="text-green-500" />;
  if (status === "planned")
    return <IconClock size={15} className="text-stone-400" />;
  return <IconPlayerPlay size={15} className="text-blue-400" />;
}

function formatCost(material: Material): string {
  if (material.type === "free" || material.cost_usd == null) return "Gratuito";
  if (material.type === "subscription")
    return `$${material.cost_usd.toFixed(2)}/mês`;
  return `$${material.cost_usd.toFixed(2)} (único)`;
}

function RenewalInfo({ renewal_date }: { renewal_date: string }) {
  const today = new Date();
  const renewDate = new Date(renewal_date + "T12:00:00");
  const days = differenceInDays(renewDate, today);

  if (days < 0) {
    return (
      <span className="text-xs text-red-600 dark:text-red-400">Vencida ⚠</span>
    );
  }
  if (days <= 7) {
    return (
      <span className="text-xs text-red-600 dark:text-red-400 font-medium">
        Renova em {days === 0 ? "hoje" : `${days}d`} ⚠
      </span>
    );
  }
  if (days <= 30) {
    return (
      <span className="text-xs text-yellow-600 dark:text-yellow-400">
        Renova em {days}d
      </span>
    );
  }
  return (
    <span className="text-xs text-stone-400">
      Renova em {renewDate.toLocaleDateString("pt-BR")}
    </span>
  );
}

type OptimisticAction =
  | { kind: "delete"; id: string }
  | { kind: "status"; id: string; status: Material["status"] };

interface MaterialRowProps {
  material: Material;
  onDelete: (id: string) => void;
  onStatusToggle: (material: Material) => void;
}

function MaterialRow({ material, onDelete, onStatusToggle }: MaterialRowProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <TypeIcon type={material.type} />

      <div className="flex flex-col min-w-0 flex-1">
        <span className="text-sm font-medium text-stone-800 dark:text-stone-100 truncate">
          {material.name}
        </span>
        {material.provider && (
          <span className="text-xs text-stone-400 truncate">{material.provider}</span>
        )}
        {material.renewal_date && material.type === "subscription" && (
          <RenewalInfo renewal_date={material.renewal_date} />
        )}
      </div>

      <span
        className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${STATUS_CLASSES[material.status]}`}
      >
        {STATUS_LABELS[material.status]}
      </span>

      <span className="text-xs text-stone-500 dark:text-stone-400 shrink-0 hidden sm:block">
        {formatCost(material)}
      </span>

      {material.url && (
        <a
          href={material.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-stone-300 hover:text-stone-500 dark:text-stone-600 dark:hover:text-stone-400 shrink-0"
          aria-label="Abrir link"
        >
          <IconExternalLink size={15} />
        </a>
      )}

      <button
        onClick={() => onStatusToggle(material)}
        className="text-stone-300 hover:text-stone-600 dark:text-stone-600 dark:hover:text-stone-300 shrink-0"
        aria-label="Alterar status"
        title={`Alterar para ${STATUS_LABELS[STATUS_CYCLE[material.status] ?? "active"]}`}
      >
        <StatusToggleIcon status={material.status} />
      </button>

      {confirming ? (
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onDelete(material.id)}
            className="text-xs text-red-600 hover:text-red-700 font-medium"
          >
            Confirmar
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="text-xs text-stone-400 hover:text-stone-600"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="text-stone-300 hover:text-red-400 dark:text-stone-600 dark:hover:text-red-500 shrink-0"
          aria-label="Excluir material"
        >
          <IconTrash size={15} />
        </button>
      )}
    </div>
  );
}

interface MaterialsListProps {
  materials: Material[];
  deleteMaterial: (id: string) => Promise<void>;
  updateMaterialStatus: (id: string, status: string) => Promise<void>;
}

export function MaterialsList({
  materials,
  deleteMaterial,
  updateMaterialStatus,
}: MaterialsListProps) {
  const [optimistic, dispatch] = useOptimistic(
    materials,
    (state, action: OptimisticAction) => {
      if (action.kind === "delete") return state.filter((m) => m.id !== action.id);
      if (action.kind === "status")
        return state.map((m) =>
          m.id === action.id ? { ...m, status: action.status } : m,
        );
      return state;
    },
  );

  function handleDelete(id: string) {
    startTransition(async () => {
      dispatch({ kind: "delete", id });
      await deleteMaterial(id);
    });
  }

  function handleStatusToggle(material: Material) {
    const nextStatus = STATUS_CYCLE[material.status] ?? "active";
    startTransition(async () => {
      dispatch({ kind: "status", id: material.id, status: nextStatus });
      await updateMaterialStatus(material.id, nextStatus);
    });
  }

  const grouped: Record<string, Material[]> = {};
  for (const m of optimistic) {
    const key = m.type ?? "free";
    (grouped[key] ??= []).push(m);
  }

  const presentTypes = TYPE_ORDER.filter((t) => grouped[t]?.length);

  if (!presentTypes.length) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <p className="text-sm text-stone-400">Nenhum material nesta categoria</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {presentTypes.map((type) => (
        <div key={type}>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-2 px-1">
            {TYPE_LABELS[type]}
          </p>
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden divide-y divide-stone-100 dark:divide-stone-800">
            {grouped[type].map((material, i) => (
              <div
                key={material.id}
                className={i % 2 === 1 ? "bg-stone-50/50 dark:bg-stone-800/20" : ""}
              >
                <MaterialRow
                  material={material}
                  onDelete={handleDelete}
                  onStatusToggle={handleStatusToggle}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

"use client";

import { useState } from "react";
import { differenceInDays } from "date-fns";
import { IconAlertTriangle, IconX } from "@tabler/icons-react";
import type { Material } from "@/types";

interface RenewalAlertProps {
  materials: Material[];
}

export function RenewalAlert({ materials }: RenewalAlertProps) {
  const [dismissed, setDismissed] = useState(false);

  const today = new Date();
  const urgent = materials.filter((m) => {
    if (!m.renewal_date || m.status !== "active" || m.type !== "subscription")
      return false;
    const days = differenceInDays(
      new Date(m.renewal_date + "T12:00:00"),
      today,
    );
    return days >= 0 && days <= 7;
  });

  if (!urgent.length || dismissed) return null;

  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40 px-4 py-3 mb-6">
      <IconAlertTriangle
        size={18}
        className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-amber-800 dark:text-amber-300 mb-1">
          Renovações próximas
        </p>
        <ul className="flex flex-col gap-0.5">
          {urgent.map((m) => {
            const days = differenceInDays(
              new Date(m.renewal_date! + "T12:00:00"),
              today,
            );
            return (
              <li
                key={m.id}
                className="text-xs text-amber-700 dark:text-amber-400"
              >
                <span className="font-medium">{m.name}</span>
                {" — "}
                {days === 0
                  ? "renova hoje"
                  : days === 1
                    ? "renova amanhã"
                    : `renova em ${days} dias`}
                {m.cost_usd != null && ` ($${m.cost_usd.toFixed(2)}/mês)`}
              </li>
            );
          })}
        </ul>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-amber-500 hover:text-amber-700 dark:text-amber-500 dark:hover:text-amber-300 shrink-0"
        aria-label="Fechar alerta"
      >
        <IconX size={16} />
      </button>
    </div>
  );
}

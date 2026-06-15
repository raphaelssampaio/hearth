"use client";

import { IconMath, IconCode, IconSwords, IconLanguage, IconDots, IconTrophy } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export type CategoryFilter =
  | "Todas"
  | "Matemática"
  | "Programação"
  | "Judô"
  | "Idiomas"
  | "Outros";

const TABS: {
  value: CategoryFilter;
  label: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
}[] = [
  { value: "Todas", label: "Todas", Icon: IconTrophy },
  { value: "Matemática", label: "Matemática", Icon: IconMath },
  { value: "Programação", label: "Programação", Icon: IconCode },
  { value: "Judô", label: "Judô", Icon: IconSwords },
  { value: "Idiomas", label: "Idiomas", Icon: IconLanguage },
  { value: "Outros", label: "Outros", Icon: IconDots },
];

interface CompetitionCategoryTabsProps {
  active: CategoryFilter;
  counts: Partial<Record<CategoryFilter, number>>;
  onChange: (category: CategoryFilter) => void;
}

export function CompetitionCategoryTabs({
  active,
  counts,
  onChange,
}: CompetitionCategoryTabsProps) {
  return (
    <div className="overflow-x-auto -mx-1 px-1 pb-0.5">
      <div className="flex gap-1 min-w-max">
        {TABS.map(({ value, label, Icon }) => {
          const count = counts[value];
          const isActive = active === value;
          return (
            <button
              key={value}
              onClick={() => onChange(value)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
                isActive
                  ? "bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 border border-green-100 dark:border-green-900"
                  : "text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-700 dark:hover:text-stone-200",
              )}
            >
              <Icon size={15} />
              {label}
              {count != null && count > 0 && (
                <span
                  className={cn(
                    "text-xs px-1.5 py-0.5 rounded-full",
                    isActive
                      ? "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-400"
                      : "bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400",
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

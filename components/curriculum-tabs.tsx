"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { CurriculumPlanCard } from "@/components/curriculum-plan-card";
import type { CurriculumPlanWithSubjects } from "@/types";

const PHASES = [
  { value: "infantil", label: "Educação Infantil" },
  { value: "fundamental", label: "Ensino Fundamental" },
  { value: "medio", label: "Ensino Médio" },
] as const;

interface CurriculumTabsProps {
  plans: CurriculumPlanWithSubjects[];
  isEditing: boolean;
  onDeletePlan: (id: string) => void;
}

export function CurriculumTabs({ plans, isEditing, onDeletePlan }: CurriculumTabsProps) {
  const phases = PHASES.filter((p) => plans.some((pl) => pl.phase === p.value));
  const defaultTab = phases[0]?.value ?? "fundamental";

  return (
    <Tabs defaultValue={defaultTab}>
      <TabsList className="mb-6">
        {phases.map((p) => (
          <TabsTrigger key={p.value} value={p.value}>
            {p.label}
            <span className="ml-1.5 text-[10px] opacity-60">
              ({plans.filter((pl) => pl.phase === p.value).length})
            </span>
          </TabsTrigger>
        ))}
      </TabsList>

      {phases.map((p) => (
        <TabsContent key={p.value} value={p.value} className="flex flex-col gap-3">
          {plans
            .filter((pl) => pl.phase === p.value)
            .map((plan) => (
              <CurriculumPlanCard
                key={plan.id}
                plan={plan}
                isEditing={isEditing}
                onDeletePlan={onDeletePlan}
              />
            ))}
        </TabsContent>
      ))}
    </Tabs>
  );
}

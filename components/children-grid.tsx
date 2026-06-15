"use client";

import { useOptimistic, useTransition } from "react";
import { ChildCard } from "@/components/child-card";
import type { Child } from "@/types";

interface ChildrenGridProps {
  children: Child[];
  deleteChild: (id: string) => Promise<void>;
}

export function ChildrenGrid({ children, deleteChild }: ChildrenGridProps) {
  const [, startTransition] = useTransition();
  const [optimisticChildren, removeChild] = useOptimistic(
    children,
    (state: Child[], id: string) => state.filter((c) => c.id !== id),
  );

  async function handleDelete(id: string) {
    startTransition(async () => {
      removeChild(id);
      await deleteChild(id);
    });
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {optimisticChildren.map((child) => (
        <ChildCard key={child.id} child={child} onDelete={handleDelete} />
      ))}
    </div>
  );
}

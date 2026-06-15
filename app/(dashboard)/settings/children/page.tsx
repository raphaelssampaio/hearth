"use client";

import { useOptimistic, useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconArrowLeft, IconCheck, IconTrash, IconUserPlus } from "@tabler/icons-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getChildren, createChild, deleteChild } from "@/lib/actions/children";
import { setActiveChildId, getChildrenWithActive } from "@/lib/actions/children-context";
import { getInitials } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Child } from "@/types";
import type { ChildFormState } from "@/lib/actions/children";
import { useActionState, useEffect } from "react";

// ─── Avatar colors ────────────────────────────────────────────────────────────
const AVATAR_COLORS = [
  "bg-green-700",
  "bg-blue-700",
  "bg-purple-700",
  "bg-orange-700",
  "bg-teal-700",
];

function avatarColor(i: number) {
  return AVATAR_COLORS[i % AVATAR_COLORS.length];
}

function calcAge(birthDate: string): number {
  const birth = new Date(birthDate + "T12:00:00");
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function fmtDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("pt-BR");
}

// ─── Add Child Dialog ─────────────────────────────────────────────────────────

const initialState: ChildFormState = { error: null, success: false };

function AddChildForm({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [state, action, pending] = useActionState(createChild, initialState);

  useEffect(() => {
    if (state.success) onSuccess();
  }, [state.success, onSuccess]);

  return (
    <form action={action} className="flex flex-col gap-4 mt-2">
      {state.error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="add-name">Nome</Label>
        <Input id="add-name" name="name" placeholder="Ex: Asaph" required autoFocus />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="add-birth_date">Data de nascimento</Label>
        <Input id="add-birth_date" name="birth_date" type="date" required />
      </div>
      <div className="flex gap-2 justify-end mt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="bg-green-700 hover:bg-green-800">
          {pending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}

// ─── Child Card ───────────────────────────────────────────────────────────────

function ChildCard({
  child,
  index,
  isActive,
  onSelect,
  onDelete,
}: {
  child: Child;
  index: number;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div
      className={cn(
        "flex items-center gap-4 p-4 rounded-xl border transition-colors",
        isActive
          ? "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950"
          : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900",
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
          avatarColor(index),
        )}
      >
        <span className="text-white text-sm font-semibold">
          {getInitials(child.name)}
        </span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-stone-800 dark:text-stone-100 truncate">
            {child.name}
          </p>
          {isActive && (
            <span className="text-[10px] font-semibold text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900 px-1.5 py-0.5 rounded-full shrink-0">
              Ativo
            </span>
          )}
        </div>
        <p className="text-xs text-stone-400">
          {calcAge(child.birth_date)} anos · {fmtDate(child.birth_date)}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {!isActive && (
          <button
            onClick={() => onSelect(child.id)}
            className="flex items-center gap-1.5 text-xs font-medium text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 hover:bg-green-50 dark:hover:bg-green-950 rounded-lg px-2.5 py-1.5 transition-colors"
          >
            <IconCheck size={13} />
            Selecionar
          </button>
        )}

        {confirming ? (
          <div className="flex items-center gap-1">
            <button
              onClick={() => onDelete(child.id)}
              className="text-xs text-red-600 hover:text-red-700 font-medium px-2 py-1"
            >
              Confirmar
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="text-xs text-stone-400 hover:text-stone-600 px-2 py-1"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
            aria-label="Excluir"
          >
            <IconTrash size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main Page (client component — needs router.refresh) ──────────────────────

export default function ChildrenSettingsPage() {
  // This page is a client component so it can use router.refresh after mutations.
  // Data is loaded via useEffect + server actions.
  const router = useRouter();
  const [children, setChildren] = useState<Child[]>([]);
  const [activeChildId, setActiveChildIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [addFormKey, setAddFormKey] = useState(0);
  const [isPending, startTransition] = useTransition();

  const [optimisticChildren, removeOptimistic] = useOptimistic(
    children,
    (state, id: string) => state.filter((c) => c.id !== id),
  );

  async function loadData() {
    const { children: list, activeChildId: id } = await getChildrenWithActive();
    setChildren(list);
    setActiveChildIdState(id ?? null);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleSelect(id: string) {
    startTransition(async () => {
      await setActiveChildId(id);
      setActiveChildIdState(id);
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      removeOptimistic(id);
      await deleteChild(id);
      // If deleted child was active, cookie auto-resets on next navigation
      if (id === activeChildId) {
        await setActiveChildId("");
      }
      const { children: list, activeChildId: newId } = await getChildrenWithActive();
      setChildren(list);
      setActiveChildIdState(newId ?? null);
      router.refresh();
    });
  }

  function handleAddSuccess() {
    setAddOpen(false);
    loadData();
    router.refresh();
  }

  return (
    <div className="max-w-lg">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/"
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
        >
          <IconArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
            Gerenciar Filhos
          </h1>
          <p className="text-sm text-stone-400 mt-0.5">
            Selecione o filho ativo ou adicione novos
          </p>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-xl bg-stone-100 dark:bg-stone-800 animate-pulse"
            />
          ))}
        </div>
      ) : optimisticChildren.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-4">
            <IconUserPlus size={24} className="text-stone-400" />
          </div>
          <p className="text-sm text-stone-500 dark:text-stone-400 mb-4">
            Nenhum filho cadastrado ainda
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 mb-6">
          {optimisticChildren.map((child, i) => (
            <ChildCard
              key={child.id}
              child={child}
              index={children.indexOf(child)}
              isActive={child.id === activeChildId}
              onSelect={handleSelect}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Add button */}
      <Dialog
        open={addOpen}
        onOpenChange={(v) => {
          setAddOpen(v);
          if (v) setAddFormKey((k) => k + 1);
        }}
      >
        <DialogTrigger asChild>
          <Button className="bg-green-700 hover:bg-green-800 gap-1.5">
            <IconUserPlus size={16} />
            Adicionar filho
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Novo filho</DialogTitle>
          </DialogHeader>
          <AddChildForm
            key={addFormKey}
            onSuccess={handleAddSuccess}
            onCancel={() => setAddOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  IconFileSpreadsheet,
  IconUpload,
  IconCheck,
  IconX,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { parseExcelFile } from "@/lib/excel-parser";
import { createCurriculumFromExcel } from "@/lib/actions/curriculum";
import { getPhaseLabel, getGradeLabel } from "@/lib/utils";
import type { ParsedPlan } from "@/types";

type Stage = "idle" | "parsing" | "preview" | "success" | "error";

interface ExcelUploadZoneProps {
  childId: string;
}

export function ExcelUploadZone({ childId }: ExcelUploadZoneProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [dragging, setDragging] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsedPlans, setParsedPlans] = useState<ParsedPlan[]>([]);

  const boundAction = useMemo(
    () => createCurriculumFromExcel.bind(null, childId),
    [childId],
  );
  const [importState, importAction, importing] = useActionState(boundAction, {
    error: null,
    success: false,
  });

  useEffect(() => {
    if (importState.success) {
      router.push("/curriculum");
    }
  }, [importState.success, router]);

  async function processFile(file: File) {
    if (!file.name.endsWith(".xlsx")) {
      setParseError("Apenas arquivos .xlsx são aceitos");
      setStage("error");
      return;
    }
    setStage("parsing");
    setParseError(null);
    try {
      const plans = await parseExcelFile(file);
      if (plans.length === 0) {
        setParseError("Nenhum dado encontrado no arquivo");
        setStage("error");
        return;
      }
      setParsedPlans(plans);
      setStage("preview");
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Erro ao ler arquivo");
      setStage("error");
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [],
  );

  function reset() {
    setStage("idle");
    setParsedPlans([]);
    setParseError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const totalSubjects = parsedPlans.reduce((s, p) => s + p.subjects.length, 0);

  if (stage === "idle" || stage === "parsing" || stage === "error") {
    return (
      <div className="flex flex-col gap-4">
        <div
          onClick={() => stage === "idle" && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={[
            "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-colors cursor-pointer",
            dragging
              ? "border-green-500 bg-green-50 dark:bg-green-950/30"
              : stage === "error"
                ? "border-red-300 bg-red-50 dark:bg-red-950/20 cursor-default"
                : "border-stone-300 dark:border-stone-700 hover:border-green-400 hover:bg-green-50/50 dark:hover:bg-green-950/20",
          ].join(" ")}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={handleFileChange}
          />

          {stage === "parsing" ? (
            <>
              <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-950 flex items-center justify-center mb-4 animate-pulse">
                <IconFileSpreadsheet size={24} className="text-green-600" />
              </div>
              <p className="text-sm font-medium text-stone-600 dark:text-stone-300">
                Lendo arquivo…
              </p>
            </>
          ) : stage === "error" ? (
            <>
              <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950 flex items-center justify-center mb-4">
                <IconX size={24} className="text-red-500" />
              </div>
              <p className="text-sm font-medium text-red-600 dark:text-red-400 mb-1">
                {parseError}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={(e) => {
                  e.stopPropagation();
                  reset();
                }}
              >
                Tentar novamente
              </Button>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-4">
                <IconFileSpreadsheet size={24} className="text-stone-400" />
              </div>
              <p className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
                Arraste o arquivo Excel aqui
              </p>
              <p className="text-xs text-stone-400 mb-4">
                ou clique para selecionar
              </p>
              <div className="flex items-center gap-1.5 text-xs text-stone-400 bg-stone-100 dark:bg-stone-800 px-3 py-1.5 rounded-full">
                <IconUpload size={12} />
                Apenas arquivos .xlsx
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (importState.success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-950 flex items-center justify-center">
          <IconCheck size={24} className="text-green-600" />
        </div>
        <p className="text-sm font-medium text-stone-600 dark:text-stone-300">
          Currículo importado com sucesso!
        </p>
        <p className="text-xs text-stone-400">Redirecionando...</p>
      </div>
    );
  }

  // Preview stage
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-stone-800 dark:text-stone-100">
            {parsedPlans.length} séries · {totalSubjects} disciplinas
            encontradas
          </p>
          <p className="text-xs text-stone-400 mt-0.5">
            Confira os dados antes de confirmar a importação
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={reset}>
          Cancelar
        </Button>
      </div>

      {/* Preview table */}
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-stone-50 dark:bg-stone-800/60 border-b border-stone-200 dark:border-stone-700">
              <th className="text-left px-4 py-2.5 font-semibold text-stone-600 dark:text-stone-300">
                Série
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-stone-600 dark:text-stone-300">
                Ano
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-stone-600 dark:text-stone-300">
                Fase
              </th>
              <th className="text-left px-4 py-2.5 font-semibold text-stone-600 dark:text-stone-300">
                Disciplinas
              </th>
            </tr>
          </thead>
          <tbody>
            {parsedPlans.map((plan, i) => (
              <tr
                key={i}
                className={
                  i % 2 === 0
                    ? "bg-white dark:bg-stone-900"
                    : "bg-stone-50/60 dark:bg-stone-800/30"
                }
              >
                <td className="px-4 py-2.5 text-stone-700 dark:text-stone-300 font-medium">
                  {getGradeLabel(plan.grade, plan.school_year)}
                </td>
                <td className="px-4 py-2.5 text-stone-500 dark:text-stone-400">
                  {plan.school_year}
                </td>
                <td className="px-4 py-2.5 text-stone-500 dark:text-stone-400">
                  {getPhaseLabel(plan.phase)}
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex flex-wrap gap-1">
                    {plan.subjects.map((s) => (
                      <span
                        key={s.name}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full font-medium"
                        style={{ background: s.color + "22", color: s.color }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: s.color }}
                        />
                        {s.name.split(" ")[0]}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {importState.error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
          {importState.error}
        </p>
      )}

      {/* Confirm form */}
      <form action={importAction} className="flex justify-end">
        <input type="hidden" name="plans" value={JSON.stringify(parsedPlans)} />
        <Button
          type="submit"
          disabled={importing}
          className="bg-green-700 hover:bg-green-800 gap-1.5"
        >
          <IconCheck size={16} />
          {importing ? "Importando…" : "Confirmar importação"}
        </Button>
      </form>
    </div>
  );
}

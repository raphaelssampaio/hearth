"use client";

import { useState, useTransition } from "react";
import { IconDownload, IconFileText, IconLoader2 } from "@tabler/icons-react";
import { getReportData } from "@/lib/actions/report";
import type { ReportData } from "@/lib/actions/report";

interface ReportGeneratorProps {
  childId: string;
}

const QUARTERS = [
  { value: 1, label: "1º Trimestre (jan–mar)" },
  { value: 2, label: "2º Trimestre (abr–jun)" },
  { value: 3, label: "3º Trimestre (jul–set)" },
  { value: 4, label: "4º Trimestre (out–dez)" },
] as const;

function currentQuarter(): 1 | 2 | 3 | 4 {
  const m = new Date().getMonth() + 1;
  if (m <= 3) return 1;
  if (m <= 6) return 2;
  if (m <= 9) return 3;
  return 4;
}

export function ReportGenerator({ childId }: ReportGeneratorProps) {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState<number>(currentYear);
  const [quarter, setQuarter] = useState<1 | 2 | 3 | 4>(currentQuarter());
  const [preview, setPreview] = useState<ReportData | null>(null);
  const [isPreviewing, startPreview] = useTransition();
  const [isDownloading, setIsDownloading] = useState(false);

  const yearOptions = [currentYear, currentYear - 1, currentYear - 2];

  function handlePreview() {
    startPreview(async () => {
      const data = await getReportData(childId, year, quarter);
      setPreview(data);
    });
  }

  async function handleDownload() {
    setIsDownloading(true);
    try {
      const url = `/api/report?childId=${childId}&year=${year}&quarter=${quarter}`;
      window.open(url, "_blank");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      {/* Controls card */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-stone-800 dark:text-stone-100 mb-4">
          Configurar relatório
        </h2>

        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* Year selector */}
          <div>
            <label className="text-xs text-stone-500 dark:text-stone-400 mb-1.5 block font-medium">
              Ano
            </label>
            <select
              value={year}
              onChange={(e) => {
                setYear(Number(e.target.value));
                setPreview(null);
              }}
              className="w-full h-10 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm text-stone-800 dark:text-stone-100 px-3 focus:outline-none focus:ring-2 focus:ring-green-600 dark:focus:ring-green-500"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Quarter selector */}
          <div>
            <label className="text-xs text-stone-500 dark:text-stone-400 mb-1.5 block font-medium">
              Trimestre
            </label>
            <select
              value={quarter}
              onChange={(e) => {
                setQuarter(Number(e.target.value) as 1 | 2 | 3 | 4);
                setPreview(null);
              }}
              className="w-full h-10 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm text-stone-800 dark:text-stone-100 px-3 focus:outline-none focus:ring-2 focus:ring-green-600 dark:focus:ring-green-500"
            >
              {QUARTERS.map((q) => (
                <option key={q.value} value={q.value}>{q.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Preview button */}
        <button
          onClick={handlePreview}
          disabled={isPreviewing}
          className="w-full h-10 rounded-lg border border-stone-200 dark:border-stone-700 text-sm text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isPreviewing ? (
            <IconLoader2 size={16} className="animate-spin" />
          ) : (
            <IconFileText size={16} />
          )}
          {isPreviewing ? "Carregando..." : "Visualizar resumo"}
        </button>
      </div>

      {/* Preview stats */}
      {preview && (
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-stone-800 dark:text-stone-100 mb-4">
            Resumo — {QUARTERS.find((q) => q.value === quarter)?.label} de {year}
          </h2>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <StatItem
              label="Sessões concluídas"
              value={`${preview.sessionStats.completed}/${preview.sessionStats.total}`}
              sub={`${preview.sessionStats.completionRate}% do planejado`}
            />
            <StatItem
              label="Livros lidos"
              value={String(preview.books.length)}
            />
            <StatItem
              label="Avaliações"
              value={String(preview.assessments.length)}
            />
            <StatItem
              label="Competições"
              value={String(preview.competitions.length)}
            />
          </div>

          {preview.subjectStats.length > 0 && (
            <div className="border-t border-stone-100 dark:border-stone-800 pt-4 mb-5">
              <p className="text-xs font-medium text-stone-500 dark:text-stone-400 mb-3">
                Por disciplina
              </p>
              <div className="flex flex-col gap-2.5">
                {preview.subjectStats.map((sub) => {
                  const rate =
                    sub.planned > 0
                      ? Math.round((sub.completed / sub.planned) * 100)
                      : 0;
                  return (
                    <div key={sub.subjectId}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="inline-block w-2 h-2 rounded-full"
                            style={{ backgroundColor: sub.color }}
                          />
                          <span className="text-xs text-stone-600 dark:text-stone-300">
                            {sub.subjectName}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-stone-700 dark:text-stone-200">
                          {rate}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${rate}%`,
                            backgroundColor: sub.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Download button */}
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="w-full h-10 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {isDownloading ? (
              <IconLoader2 size={16} className="animate-spin" />
            ) : (
              <IconDownload size={16} />
            )}
            {isDownloading ? "Gerando PDF..." : "Baixar PDF"}
          </button>
        </div>
      )}

      {/* Direct download (before preview) */}
      {!preview && (
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="w-full max-w-lg h-10 rounded-lg bg-green-700 hover:bg-green-800 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          {isDownloading ? (
            <IconLoader2 size={16} className="animate-spin" />
          ) : (
            <IconDownload size={16} />
          )}
          {isDownloading ? "Gerando PDF..." : "Baixar PDF direto"}
        </button>
      )}
    </div>
  );
}

function StatItem({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="border border-stone-100 dark:border-stone-800 rounded-lg p-3">
      <p className="text-xs text-stone-400 mb-0.5">{label}</p>
      <p className="text-lg font-semibold text-stone-800 dark:text-stone-100">
        {value}
      </p>
      {sub && <p className="text-xs text-stone-400">{sub}</p>}
    </div>
  );
}

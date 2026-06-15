import { requireActiveChild } from "@/lib/get-active-child";
import { ExcelUploadZone } from "@/components/excel-upload-zone";

export default async function ImportPage() {
  const child = await requireActiveChild();

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
          Importar Currículo
        </h1>
        <p className="text-sm text-stone-400 mt-0.5">
          Faça upload do arquivo Excel para importar o currículo completo
        </p>
      </div>

      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-6 pb-5 border-b border-stone-100 dark:border-stone-800">
          <div className="w-7 h-7 rounded-full bg-green-700 flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-semibold">
              {child.name[0]}
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-stone-700 dark:text-stone-300">
              {child.name}
            </p>
            <p className="text-[10px] text-stone-400">
              O currículo existente será substituído ao importar
            </p>
          </div>
        </div>

        <ExcelUploadZone childId={child.id} />
      </div>
    </div>
  );
}

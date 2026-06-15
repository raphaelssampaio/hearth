import { IconFileSpreadsheet } from "@tabler/icons-react";
import { getChildren } from "@/lib/actions/children";
import { ExcelUploadZone } from "@/components/excel-upload-zone";

export default async function ImportPage() {
  const children = await getChildren();
  const firstChild = children[0];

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

      {!firstChild ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-4">
            <IconFileSpreadsheet size={24} className="text-stone-400" />
          </div>
          <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
            Nenhum filho cadastrado
          </h2>
          <p className="text-xs text-stone-400">
            Cadastre um filho antes de importar o currículo
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-6 pb-5 border-b border-stone-100 dark:border-stone-800">
            <div className="w-7 h-7 rounded-full bg-green-700 flex items-center justify-center shrink-0">
              <span className="text-white text-xs font-semibold">
                {firstChild.name[0]}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-stone-700 dark:text-stone-300">
                {firstChild.name}
              </p>
              <p className="text-[10px] text-stone-400">
                O currículo existente será substituído ao importar
              </p>
            </div>
          </div>

          <ExcelUploadZone childId={firstChild.id} />
        </div>
      )}
    </div>
  );
}

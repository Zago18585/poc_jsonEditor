import fs from "fs/promises";
import path from "path";
import JsonEditorForm from "./JsonEditorForm";
import type { AttributeContent, ButtonItem, ButtonVariable, FilterItem } from "./actions";

function parseButtonVariables(vars: unknown): ButtonVariable[] {
  if (vars && !Array.isArray(vars) && typeof vars === "object") {
    return Object.entries(vars as Record<string, unknown>).map(([key, value]) => ({
      key,
      value: String(value),
    }));
  }
  return [];
}

async function readJson<T>(filePath: string): Promise<T> {
  const raw = await fs.readFile(filePath, "utf-8");
  return JSON.parse(raw) as T;
}

export default async function JsonEditorPage() {
  const tempPath = path.join(process.cwd(), "jsonfile", "temp.json");
  const optionsPath = path.join(process.cwd(), "jsonfile", "form-options.json");

  const [tempData, options] = await Promise.all([
    readJson<Record<string, unknown>>(tempPath),
    readJson<{
      FormType: { value: string; label: string }[];
      ListKind: { value: string; label: string }[];
      FilterType: { value: string; label: string }[];
    }>(optionsPath),
  ]);

  const initialData = {
    Code: String(tempData.Code ?? ""),
    Title: String(tempData.Title ?? ""),
    FormType: String(tempData.FormType ?? ""),
    IsAppBarVisible: Boolean(tempData.IsAppBarVisible),
    Comments: String(tempData.Comments ?? ""),
    ListKind: String(tempData.ListKind ?? ""),
    LoadingQuery: String(tempData.LoadingQuery ?? ""),
    LineKey: String(tempData.LineKey ?? ""),
    AttributesContent: Array.isArray(tempData.AttributesContent)
      ? (tempData.AttributesContent as AttributeContent[])
      : [],
    Button: Array.isArray(tempData.Button)
      ? (tempData.Button as Record<string, unknown>[]).map((b) => ({
          Enabled: String(b.Enabled ?? "true"),
          ButtonImage: String(b.ButtonImage ?? ""),
          ButtonName: String(b.ButtonName ?? ""),
          ButtonPreGoToJson: String(b.ButtonPreGoToJson ?? ""),
          ButtonGoToJson: String(b.ButtonGoToJson ?? ""),
          ButtonNextFormIsNewEntity: Boolean(b.ButtonNextFormIsNewEntity),
          ButtonBackButtonEnabled: Boolean(b.ButtonBackButtonEnabled),
          ButtonRefreshFormOnReturn: Boolean(b.ButtonRefreshFormOnReturn),
          ButtonQuestion: String(b.ButtonQuestion ?? ""),
          ButtonIsPopup: Boolean(b.ButtonIsPopup),
          Comments: String(b.Comments ?? ""),
          ButtonNextFormVariables: parseButtonVariables(b.ButtonNextFormVariables),
        } satisfies ButtonItem))
      : [],
    Filter: Array.isArray(tempData.Filter)
      ? (tempData.Filter as Record<string, unknown>[]).map((f) => ({
          UniqueColumnCode: String(f.UniqueColumnCode ?? ""),
          FilterLabel: String(f.FilterLabel ?? ""),
          ColumnName: String(f.ColumnName ?? ""),
          FilterType: String(f.FilterType ?? "String"),
          TextSearchWay: String(f.TextSearchWay ?? ""),
          ListQuery: String(f.ListQuery ?? ""),
          PreSelectedValue: String(f.PreSelectedValue ?? ""),
          MandatoryListQuery: Boolean(f.MandatoryListQuery),
          Comments: String(f.Comments ?? ""),
        } satisfies FilterItem))
      : [],
  };

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950 px-4 py-12">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            JSON Editor
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Editing <span className="font-mono">jsonfile/temp.json</span>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-8 py-8 shadow-sm">
          <JsonEditorForm
            initialData={initialData}
            formTypeOptions={options.FormType}
            listKindOptions={options.ListKind}
            filterTypeOptions={options.FilterType}
          />
        </div>
      </div>
    </div>
  );
}

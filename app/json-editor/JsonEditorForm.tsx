"use client";

import { useRef, useState, useTransition } from "react";
import { saveFormHeader, saveAttributesContent, saveButtons, saveFilters } from "./actions";
import type { AttributeContent, ButtonItem, ButtonVariable, FilterItem } from "./actions";

type Option = { value: string; label: string };

const emptyAttribute = (): AttributeContent => ({
  AttributeNo: 0,
  AttributeName: "",
  ColumnName: "",
  AttributeType: "String",
  SuffixColumn: "",
  Label: "",
  FontSize: 14,
  IsBold: false,
  IsItalic: false,
  ColorByColumn: "",
  GridMaximumWidth: undefined,
  GridRowFontSize: 14,
  GridOverflow: false,
});

const emptyFilter = (): FilterItem => ({
  UniqueColumnCode: "",
  FilterLabel: "",
  ColumnName: "",
  FilterType: "String",
  TextSearchWay: "",
  ListQuery: "",
  PreSelectedValue: "",
  MandatoryListQuery: false,
  Comments: "",
});

const emptyButton = (): ButtonItem => ({
  Enabled: "true",
  ButtonImage: "",
  ButtonName: "",
  ButtonPreGoToJson: "",
  ButtonGoToJson: "",
  ButtonNextFormIsNewEntity: false,
  ButtonBackButtonEnabled: false,
  ButtonRefreshFormOnReturn: false,
  ButtonQuestion: "",
  ButtonIsPopup: false,
  Comments: "",
  ButtonNextFormVariables: [],
});

type Props = {
  initialData: {
    Code: string;
    Title: string;
    FormType: string;
    IsAppBarVisible: boolean;
    Comments: string;
    ListKind: string;
    LoadingQuery: string;
    LineKey: string;
    AttributesContent: AttributeContent[];
    Button: ButtonItem[];
    Filter: FilterItem[];
  };
  formTypeOptions: Option[];
  listKindOptions: Option[];
  filterTypeOptions: Option[];
};

function Toggle({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1 ${
        value ? "bg-purple-600" : "bg-zinc-300 dark:bg-zinc-600"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          value ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function JsonEditorForm({
  initialData,
  formTypeOptions,
  listKindOptions,
  filterTypeOptions,
}: Props) {
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const codeRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const formTypeRef = useRef<HTMLSelectElement>(null);
  const isAppBarVisibleRef = useRef<HTMLInputElement>(null);
  const commentsRef = useRef<HTMLInputElement>(null);
  const listKindRef = useRef<HTMLSelectElement>(null);
  const loadingQueryRef = useRef<HTMLTextAreaElement>(null);
  const lineKeyRef = useRef<HTMLInputElement>(null);

  // Attributes state
  const [attributes, setAttributes] = useState<AttributeContent[]>(
    initialData.AttributesContent
  );
  const [editingItem, setEditingItem] = useState<AttributeContent | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [attrSaved, setAttrSaved] = useState(false);
  const [isAttrPending, startAttrTransition] = useTransition();

  // Buttons state
  const [buttons, setButtons] = useState<ButtonItem[]>(initialData.Button);
  const [editingButton, setEditingButton] = useState<ButtonItem | null>(null);
  const [editingButtonIndex, setEditingButtonIndex] = useState<number | null>(null);
  const [btnSaved, setBtnSaved] = useState(false);
  const [isBtnPending, startBtnTransition] = useTransition();

  // Filters state
  const [filters, setFilters] = useState<FilterItem[]>(initialData.Filter);
  const [editingFilter, setEditingFilter] = useState<FilterItem | null>(null);
  const [editingFilterIndex, setEditingFilterIndex] = useState<number | null>(null);
  const [filterSaved, setFilterSaved] = useState(false);
  const [isFilterPending, startFilterTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    startTransition(async () => {
      await saveFormHeader({
        Code: codeRef.current!.value,
        Title: titleRef.current!.value,
        FormType: formTypeRef.current!.value,
        IsAppBarVisible: isAppBarVisibleRef.current!.checked,
        Comments: commentsRef.current!.value,
        ListKind: listKindRef.current!.value,
        LoadingQuery: loadingQueryRef.current!.value,
        LineKey: lineKeyRef.current!.value,
      });
      setSaved(true);
    });
  }

  function handleAddAttribute() {
    setEditingIndex(-1);
    setEditingItem({ ...emptyAttribute(), AttributeNo: attributes.length + 1 });
    setAttrSaved(false);
  }

  function handleEditAttribute(index: number) {
    setEditingIndex(index);
    setEditingItem({ ...attributes[index] });
    setAttrSaved(false);
  }

  function handleDeleteAttribute(index: number) {
    setAttributes((prev) => prev.filter((_, i) => i !== index));
    setAttrSaved(false);
    if (editingIndex === index) {
      setEditingItem(null);
      setEditingIndex(null);
    }
  }

  function handleSaveEdit() {
    if (!editingItem) return;
    if (editingIndex === -1) {
      setAttributes((prev) => [...prev, editingItem]);
    } else {
      setAttributes((prev) =>
        prev.map((item, i) => (i === editingIndex ? editingItem : item))
      );
    }
    setEditingItem(null);
    setEditingIndex(null);
  }

  function handleCancelEdit() {
    setEditingItem(null);
    setEditingIndex(null);
  }

  function handleSaveAttributes() {
    setAttrSaved(false);
    startAttrTransition(async () => {
      await saveAttributesContent(attributes);
      setAttrSaved(true);
    });
  }

  function updateEditing<K extends keyof AttributeContent>(
    field: K,
    value: AttributeContent[K]
  ) {
    setEditingItem((prev) => (prev ? { ...prev, [field]: value } : null));
  }

  // Button handlers
  function handleAddButton() {
    setEditingButtonIndex(-1);
    setEditingButton(emptyButton());
    setBtnSaved(false);
  }

  function handleEditButton(index: number) {
    setEditingButtonIndex(index);
    setEditingButton({ ...buttons[index], ButtonNextFormVariables: [...buttons[index].ButtonNextFormVariables] });
    setBtnSaved(false);
  }

  function handleDeleteButton(index: number) {
    setButtons((prev) => prev.filter((_, i) => i !== index));
    setBtnSaved(false);
    if (editingButtonIndex === index) {
      setEditingButton(null);
      setEditingButtonIndex(null);
    }
  }

  function handleSaveButtonEdit() {
    if (!editingButton) return;
    if (editingButtonIndex === -1) {
      setButtons((prev) => [...prev, editingButton]);
    } else {
      setButtons((prev) =>
        prev.map((item, i) => (i === editingButtonIndex ? editingButton : item))
      );
    }
    setEditingButton(null);
    setEditingButtonIndex(null);
  }

  function handleCancelButtonEdit() {
    setEditingButton(null);
    setEditingButtonIndex(null);
  }

  function handleSaveButtons() {
    setBtnSaved(false);
    startBtnTransition(async () => {
      await saveButtons(buttons);
      setBtnSaved(true);
    });
  }

  function updateButton<K extends keyof ButtonItem>(field: K, value: ButtonItem[K]) {
    setEditingButton((prev) => (prev ? { ...prev, [field]: value } : null));
  }

  function addButtonVariable() {
    setEditingButton((prev) =>
      prev ? { ...prev, ButtonNextFormVariables: [...prev.ButtonNextFormVariables, { key: "", value: "" }] } : null
    );
  }

  function updateButtonVariable(index: number, field: keyof ButtonVariable, val: string) {
    setEditingButton((prev) => {
      if (!prev) return null;
      const vars = prev.ButtonNextFormVariables.map((v, i) =>
        i === index ? { ...v, [field]: val } : v
      );
      return { ...prev, ButtonNextFormVariables: vars };
    });
  }

  function deleteButtonVariable(index: number) {
    setEditingButton((prev) => {
      if (!prev) return null;
      return { ...prev, ButtonNextFormVariables: prev.ButtonNextFormVariables.filter((_, i) => i !== index) };
    });
  }

  // Filter handlers
  function handleAddFilter() {
    setEditingFilterIndex(-1);
    setEditingFilter(emptyFilter());
    setFilterSaved(false);
  }

  function handleEditFilter(index: number) {
    setEditingFilterIndex(index);
    setEditingFilter({ ...filters[index] });
    setFilterSaved(false);
  }

  function handleDeleteFilter(index: number) {
    setFilters((prev) => prev.filter((_, i) => i !== index));
    setFilterSaved(false);
    if (editingFilterIndex === index) {
      setEditingFilter(null);
      setEditingFilterIndex(null);
    }
  }

  function handleSaveFilterEdit() {
    if (!editingFilter) return;
    if (editingFilterIndex === -1) {
      setFilters((prev) => [...prev, editingFilter]);
    } else {
      setFilters((prev) =>
        prev.map((item, i) => (i === editingFilterIndex ? editingFilter : item))
      );
    }
    setEditingFilter(null);
    setEditingFilterIndex(null);
  }

  function handleCancelFilterEdit() {
    setEditingFilter(null);
    setEditingFilterIndex(null);
  }

  function handleSaveFilters() {
    setFilterSaved(false);
    startFilterTransition(async () => {
      await saveFilters(filters);
      setFilterSaved(true);
    });
  }

  function updateFilter<K extends keyof FilterItem>(field: K, value: FilterItem[K]) {
    setEditingFilter((prev) => (prev ? { ...prev, [field]: value } : null));
  }

  const inputClass =
    "rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-50 outline-none focus:ring-2 focus:ring-purple-500 transition w-full";
  const labelClass = "text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1 block";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Row 1: Code + Title + FormType */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label htmlFor="Code" className={labelClass}>Code</label>
          <input
            id="Code"
            type="text"
            ref={codeRef}
            defaultValue={initialData.Code}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="Title" className={labelClass}>Title</label>
          <input
            id="Title"
            type="text"
            ref={titleRef}
            defaultValue={initialData.Title}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="FormType" className={labelClass}>Form Type</label>
          <select
            id="FormType"
            ref={formTypeRef}
            defaultValue={initialData.FormType}
            className={inputClass}
          >
            {formTypeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: ListKind + Comments + IsAppBarVisible */}
      <div className="grid grid-cols-3 gap-4 items-end">
        <div>
          <label htmlFor="ListKind" className={labelClass}>List Kind</label>
          <select
            id="ListKind"
            ref={listKindRef}
            defaultValue={initialData.ListKind}
            className={inputClass}
          >
            {listKindOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="Comments" className={labelClass}>Comments</label>
          <input
            id="Comments"
            type="text"
            ref={commentsRef}
            defaultValue={initialData.Comments}
            className={inputClass}
          />
        </div>
        <div className="flex items-center gap-3 pb-2.5">
          <input
            id="IsAppBarVisible"
            type="checkbox"
            ref={isAppBarVisibleRef}
            defaultChecked={initialData.IsAppBarVisible}
            className="h-4 w-4 rounded border-zinc-300 accent-purple-600"
          />
          <label htmlFor="IsAppBarVisible" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Is App Bar Visible
          </label>
        </div>
      </div>

      {/* Row 3: LineKey */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label htmlFor="LineKey" className={labelClass}>Line Key</label>
          <input
            id="LineKey"
            type="text"
            ref={lineKeyRef}
            defaultValue={initialData.LineKey}
            className={inputClass}
          />
        </div>
      </div>

      {/* LoadingQuery */}
      <div>
        <label htmlFor="LoadingQuery" className={labelClass}>Loading Query</label>
        <textarea
          id="LoadingQuery"
          ref={loadingQueryRef}
          defaultValue={initialData.LoadingQuery}
          rows={3}
          className={`${inputClass} resize-y font-mono text-xs`}
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-purple-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50 transition-colors"
        >
          {isPending ? "Saving…" : "Save Changes"}
        </button>
        {saved && (
          <span className="text-sm text-green-600 dark:text-green-400 font-medium">
            Saved successfully!
          </span>
        )}
      </div>

      {/* Divider */}
      <hr className="border-zinc-200 dark:border-zinc-800" />

      {/* AttributesContent Section */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            Attributes Content
          </h2>
          <button
            type="button"
            onClick={handleAddAttribute}
            className="rounded-full bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors"
          >
            + Add Attribute
          </button>
        </div>

        {/* Attributes Table */}
        {attributes.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60">
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">#</th>
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Name</th>
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Column</th>
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Label</th>
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Type</th>
                  <th className="px-3 py-2.5 text-center font-medium text-zinc-600 dark:text-zinc-400">Bold</th>
                  <th className="px-3 py-2.5 text-center font-medium text-zinc-600 dark:text-zinc-400">Italic</th>
                  <th className="px-3 py-2.5 text-center font-medium text-zinc-600 dark:text-zinc-400">Overflow</th>
                  <th className="px-3 py-2.5 text-right font-medium text-zinc-600 dark:text-zinc-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {attributes.map((attr, i) => (
                  <tr
                    key={i}
                    className={`border-b border-zinc-100 dark:border-zinc-800/60 last:border-0 ${
                      editingIndex === i
                        ? "bg-purple-50 dark:bg-purple-900/10"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-800/30"
                    }`}
                  >
                    <td className="px-3 py-2.5 text-zinc-500 dark:text-zinc-400">{attr.AttributeNo}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-zinc-900 dark:text-zinc-100">{attr.AttributeName}</td>
                    <td className="px-3 py-2.5 text-zinc-700 dark:text-zinc-300">{attr.ColumnName}</td>
                    <td className="px-3 py-2.5 text-zinc-700 dark:text-zinc-300">{attr.Label}</td>
                    <td className="px-3 py-2.5 text-zinc-500 dark:text-zinc-400">{attr.AttributeType}</td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`inline-block h-2 w-2 rounded-full ${attr.IsBold ? "bg-purple-500" : "bg-zinc-300 dark:bg-zinc-600"}`} />
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`inline-block h-2 w-2 rounded-full ${attr.IsItalic ? "bg-purple-500" : "bg-zinc-300 dark:bg-zinc-600"}`} />
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`inline-block h-2 w-2 rounded-full ${attr.GridOverflow ? "bg-purple-500" : "bg-zinc-300 dark:bg-zinc-600"}`} />
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditAttribute(i)}
                          className="rounded px-2.5 py-1 text-xs font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAttribute(i)}
                          className="rounded px-2.5 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
            No attributes yet. Click &quot;+ Add Attribute&quot; to create one.
          </div>
        )}

        {/* Inline Edit / Add Form */}
        {editingItem && (
          <div className="rounded-xl border border-purple-200 dark:border-purple-800/50 bg-purple-50/50 dark:bg-purple-900/10 p-5 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              {editingIndex === -1
                ? "New Attribute"
                : `Edit — ${editingItem.AttributeName || "untitled"}`}
            </h3>

            {/* Row 1: No, AttributeName, ColumnName, AttributeType */}
            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Attribute No</label>
                <input
                  type="number"
                  value={editingItem.AttributeNo}
                  onChange={(e) => updateEditing("AttributeNo", Number(e.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Attribute Name</label>
                <input
                  type="text"
                  value={editingItem.AttributeName}
                  onChange={(e) => updateEditing("AttributeName", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Column Name</label>
                <input
                  type="text"
                  value={editingItem.ColumnName}
                  onChange={(e) => updateEditing("ColumnName", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Attribute Type</label>
                <input
                  type="text"
                  value={editingItem.AttributeType}
                  onChange={(e) => updateEditing("AttributeType", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Row 2: Label, SuffixColumn, ColorByColumn, FontSize */}
            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Label</label>
                <input
                  type="text"
                  value={editingItem.Label}
                  onChange={(e) => updateEditing("Label", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Suffix Column</label>
                <input
                  type="text"
                  value={editingItem.SuffixColumn}
                  onChange={(e) => updateEditing("SuffixColumn", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Color By Column</label>
                <input
                  type="text"
                  value={editingItem.ColorByColumn}
                  onChange={(e) => updateEditing("ColorByColumn", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Font Size</label>
                <input
                  type="number"
                  value={editingItem.FontSize}
                  onChange={(e) => updateEditing("FontSize", Number(e.target.value))}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Row 3: Grid fields + Toggles */}
            <div className="grid grid-cols-5 gap-3 items-end">
              <div>
                <label className={labelClass}>Grid Max Width</label>
                <input
                  type="number"
                  value={editingItem.GridMaximumWidth ?? ""}
                  onChange={(e) =>
                    updateEditing(
                      "GridMaximumWidth",
                      e.target.value === "" ? undefined : Number(e.target.value)
                    )
                  }
                  placeholder="optional"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Grid Row Font Size</label>
                <input
                  type="number"
                  value={editingItem.GridRowFontSize ?? ""}
                  onChange={(e) =>
                    updateEditing(
                      "GridRowFontSize",
                      e.target.value === "" ? undefined : Number(e.target.value)
                    )
                  }
                  placeholder="optional"
                  className={inputClass}
                />
              </div>
              <div>
                <span className={labelClass}>Bold</span>
                <div className="flex items-center gap-2 py-2.5">
                  <Toggle value={editingItem.IsBold} onChange={(v) => updateEditing("IsBold", v)} />
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">
                    {editingItem.IsBold ? "On" : "Off"}
                  </span>
                </div>
              </div>
              <div>
                <span className={labelClass}>Italic</span>
                <div className="flex items-center gap-2 py-2.5">
                  <Toggle value={editingItem.IsItalic} onChange={(v) => updateEditing("IsItalic", v)} />
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">
                    {editingItem.IsItalic ? "On" : "Off"}
                  </span>
                </div>
              </div>
              <div>
                <span className={labelClass}>Grid Overflow</span>
                <div className="flex items-center gap-2 py-2.5">
                  <Toggle
                    value={editingItem.GridOverflow ?? false}
                    onChange={(v) => updateEditing("GridOverflow", v)}
                  />
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">
                    {editingItem.GridOverflow ? "On" : "Off"}
                  </span>
                </div>
              </div>
            </div>

            {/* Edit Actions */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleSaveEdit}
                className="rounded-full bg-purple-600 px-5 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors"
              >
                {editingIndex === -1 ? "Add" : "Update"}
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="rounded-full border border-zinc-300 dark:border-zinc-700 px-5 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Save Attributes Button */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleSaveAttributes}
            disabled={isAttrPending}
            className="rounded-full bg-purple-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            {isAttrPending ? "Saving…" : "Save Attributes"}
          </button>
          {attrSaved && (
            <span className="text-sm text-green-600 dark:text-green-400 font-medium">
              Attributes saved!
            </span>
          )}
        </div>
      </div>

      {/* Divider */}
      <hr className="border-zinc-200 dark:border-zinc-800" />

      {/* Button Section */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Buttons</h2>
          <button
            type="button"
            onClick={handleAddButton}
            className="rounded-full bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors"
          >
            + Add Button
          </button>
        </div>

        {/* Buttons Table */}
        {buttons.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60">
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Name</th>
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Image</th>
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Go To Json</th>
                  <th className="px-3 py-2.5 text-center font-medium text-zinc-600 dark:text-zinc-400">Enabled</th>
                  <th className="px-3 py-2.5 text-center font-medium text-zinc-600 dark:text-zinc-400">Popup</th>
                  <th className="px-3 py-2.5 text-center font-medium text-zinc-600 dark:text-zinc-400">Vars</th>
                  <th className="px-3 py-2.5 text-right font-medium text-zinc-600 dark:text-zinc-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {buttons.map((btn, i) => (
                  <tr
                    key={i}
                    className={`border-b border-zinc-100 dark:border-zinc-800/60 last:border-0 ${
                      editingButtonIndex === i
                        ? "bg-purple-50 dark:bg-purple-900/10"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-800/30"
                    }`}
                  >
                    <td className="px-3 py-2.5 font-medium text-zinc-900 dark:text-zinc-100">{btn.ButtonName}</td>
                    <td className="px-3 py-2.5 text-zinc-500 dark:text-zinc-400">{btn.ButtonImage}</td>
                    <td className="px-3 py-2.5 text-zinc-700 dark:text-zinc-300 font-mono text-xs">{btn.ButtonGoToJson}</td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`inline-block h-2 w-2 rounded-full ${btn.Enabled === "true" ? "bg-purple-500" : "bg-zinc-300 dark:bg-zinc-600"}`} />
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`inline-block h-2 w-2 rounded-full ${btn.ButtonIsPopup ? "bg-purple-500" : "bg-zinc-300 dark:bg-zinc-600"}`} />
                    </td>
                    <td className="px-3 py-2.5 text-center text-zinc-500 dark:text-zinc-400">
                      {btn.ButtonNextFormVariables.length}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditButton(i)}
                          className="rounded px-2.5 py-1 text-xs font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteButton(i)}
                          className="rounded px-2.5 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
            No buttons yet. Click &quot;+ Add Button&quot; to create one.
          </div>
        )}

        {/* Inline Button Edit Form */}
        {editingButton && (
          <div className="rounded-xl border border-purple-200 dark:border-purple-800/50 bg-purple-50/50 dark:bg-purple-900/10 p-5 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              {editingButtonIndex === -1 ? "New Button" : `Edit — ${editingButton.ButtonName || "untitled"}`}
            </h3>

            {/* Row 1: Name, Image, GoToJson, PreGoToJson */}
            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Button Name</label>
                <input
                  type="text"
                  value={editingButton.ButtonName}
                  onChange={(e) => updateButton("ButtonName", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Button Image</label>
                <input
                  type="text"
                  value={editingButton.ButtonImage}
                  onChange={(e) => updateButton("ButtonImage", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Go To Json</label>
                <input
                  type="text"
                  value={editingButton.ButtonGoToJson}
                  onChange={(e) => updateButton("ButtonGoToJson", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Pre Go To Json</label>
                <input
                  type="text"
                  value={editingButton.ButtonPreGoToJson}
                  onChange={(e) => updateButton("ButtonPreGoToJson", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Row 2: Question, Comments, Enabled */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Button Question</label>
                <input
                  type="text"
                  value={editingButton.ButtonQuestion}
                  onChange={(e) => updateButton("ButtonQuestion", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Comments</label>
                <input
                  type="text"
                  value={editingButton.Comments}
                  onChange={(e) => updateButton("Comments", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Enabled</label>
                <select
                  value={editingButton.Enabled}
                  onChange={(e) => updateButton("Enabled", e.target.value)}
                  className={inputClass}
                >
                  <option value="true">true</option>
                  <option value="false">false</option>
                </select>
              </div>
            </div>

            {/* Row 3: Toggles */}
            <div className="grid grid-cols-4 gap-3">
              {(
                [
                  ["ButtonNextFormIsNewEntity", "New Entity"],
                  ["ButtonBackButtonEnabled", "Back Button"],
                  ["ButtonRefreshFormOnReturn", "Refresh On Return"],
                  ["ButtonIsPopup", "Is Popup"],
                ] as [keyof ButtonItem, string][]
              ).map(([field, label]) => (
                <div key={field}>
                  <span className={labelClass}>{label}</span>
                  <div className="flex items-center gap-2 py-2.5">
                    <Toggle
                      value={editingButton[field] as boolean}
                      onChange={(v) => updateButton(field, v as ButtonItem[typeof field])}
                    />
                    <span className="text-sm text-zinc-500 dark:text-zinc-400">
                      {editingButton[field] ? "On" : "Off"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* ButtonNextFormVariables — key/value dictionary */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Next Form Variables
                </span>
                <button
                  type="button"
                  onClick={addButtonVariable}
                  className="rounded px-3 py-1 text-xs font-medium text-purple-600 dark:text-purple-400 border border-purple-300 dark:border-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                >
                  + Add Variable
                </button>
              </div>

              {editingButton.ButtonNextFormVariables.length > 0 ? (
                <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60">
                        <th className="px-3 py-2 text-left font-medium text-zinc-600 dark:text-zinc-400 w-1/2">Key</th>
                        <th className="px-3 py-2 text-left font-medium text-zinc-600 dark:text-zinc-400 w-1/2">Value</th>
                        <th className="px-3 py-2 w-10" />
                      </tr>
                    </thead>
                    <tbody>
                      {editingButton.ButtonNextFormVariables.map((v, vi) => (
                        <tr key={vi} className="border-b border-zinc-100 dark:border-zinc-800/60 last:border-0">
                          <td className="px-2 py-1.5">
                            <input
                              type="text"
                              value={v.key}
                              onChange={(e) => updateButtonVariable(vi, "key", e.target.value)}
                              placeholder="key"
                              className={inputClass}
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="text"
                              value={v.value}
                              onChange={(e) => updateButtonVariable(vi, "value", e.target.value)}
                              placeholder="value"
                              className={inputClass}
                            />
                          </td>
                          <td className="px-2 py-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => deleteButtonVariable(vi)}
                              className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                              aria-label="Remove variable"
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-zinc-400 dark:text-zinc-500 italic">
                  No variables. Click &quot;+ Add Variable&quot; to add key/value pairs.
                </p>
              )}
            </div>

            {/* Button Edit Actions */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleSaveButtonEdit}
                className="rounded-full bg-purple-600 px-5 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors"
              >
                {editingButtonIndex === -1 ? "Add" : "Update"}
              </button>
              <button
                type="button"
                onClick={handleCancelButtonEdit}
                className="rounded-full border border-zinc-300 dark:border-zinc-700 px-5 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Save Buttons */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleSaveButtons}
            disabled={isBtnPending}
            className="rounded-full bg-purple-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            {isBtnPending ? "Saving…" : "Save Buttons"}
          </button>
          {btnSaved && (
            <span className="text-sm text-green-600 dark:text-green-400 font-medium">
              Buttons saved!
            </span>
          )}
        </div>
      </div>

      {/* Divider */}
      <hr className="border-zinc-200 dark:border-zinc-800" />

      {/* Filter Section */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Filters</h2>
          <button
            type="button"
            onClick={handleAddFilter}
            className="rounded-full bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors"
          >
            + Add Filter
          </button>
        </div>

        {/* Filters Table */}
        {filters.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60">
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Label</th>
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Column</th>
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Type</th>
                  <th className="px-3 py-2.5 text-left font-medium text-zinc-600 dark:text-zinc-400">Search Way</th>
                  <th className="px-3 py-2.5 text-center font-medium text-zinc-600 dark:text-zinc-400">Mandatory</th>
                  <th className="px-3 py-2.5 text-right font-medium text-zinc-600 dark:text-zinc-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filters.map((f, i) => (
                  <tr
                    key={i}
                    className={`border-b border-zinc-100 dark:border-zinc-800/60 last:border-0 ${
                      editingFilterIndex === i
                        ? "bg-purple-50 dark:bg-purple-900/10"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-800/30"
                    }`}
                  >
                    <td className="px-3 py-2.5 font-medium text-zinc-900 dark:text-zinc-100">{f.FilterLabel}</td>
                    <td className="px-3 py-2.5 text-zinc-700 dark:text-zinc-300">{f.ColumnName}</td>
                    <td className="px-3 py-2.5 text-zinc-500 dark:text-zinc-400">{f.FilterType}</td>
                    <td className="px-3 py-2.5 text-zinc-500 dark:text-zinc-400">{f.TextSearchWay || "—"}</td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`inline-block h-2 w-2 rounded-full ${f.MandatoryListQuery ? "bg-purple-500" : "bg-zinc-300 dark:bg-zinc-600"}`} />
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditFilter(i)}
                          className="rounded px-2.5 py-1 text-xs font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFilter(i)}
                          className="rounded px-2.5 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
            No filters yet. Click &quot;+ Add Filter&quot; to create one.
          </div>
        )}

        {/* Inline Filter Edit Form */}
        {editingFilter && (
          <div className="rounded-xl border border-purple-200 dark:border-purple-800/50 bg-purple-50/50 dark:bg-purple-900/10 p-5 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              {editingFilterIndex === -1 ? "New Filter" : `Edit — ${editingFilter.FilterLabel || "untitled"}`}
            </h3>

            {/* Row 1: UniqueColumnCode, FilterLabel, ColumnName, FilterType */}
            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Unique Column Code</label>
                <input
                  type="text"
                  value={editingFilter.UniqueColumnCode}
                  onChange={(e) => updateFilter("UniqueColumnCode", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Filter Label</label>
                <input
                  type="text"
                  value={editingFilter.FilterLabel}
                  onChange={(e) => updateFilter("FilterLabel", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Column Name</label>
                <input
                  type="text"
                  value={editingFilter.ColumnName}
                  onChange={(e) => updateFilter("ColumnName", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Filter Type</label>
                <select
                  value={editingFilter.FilterType}
                  onChange={(e) => updateFilter("FilterType", e.target.value)}
                  className={inputClass}
                >
                  {filterTypeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: TextSearchWay, PreSelectedValue, Comments */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Text Search Way</label>
                <input
                  type="text"
                  value={editingFilter.TextSearchWay}
                  onChange={(e) => updateFilter("TextSearchWay", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Pre Selected Value</label>
                <input
                  type="text"
                  value={editingFilter.PreSelectedValue}
                  onChange={(e) => updateFilter("PreSelectedValue", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Comments</label>
                <input
                  type="text"
                  value={editingFilter.Comments}
                  onChange={(e) => updateFilter("Comments", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Row 3: ListQuery (full width) + MandatoryListQuery toggle */}
            <div className="grid grid-cols-4 gap-3 items-end">
              <div className="col-span-3">
                <label className={labelClass}>List Query</label>
                <textarea
                  value={editingFilter.ListQuery}
                  onChange={(e) => updateFilter("ListQuery", e.target.value)}
                  rows={2}
                  className={`${inputClass} resize-y font-mono text-xs`}
                />
              </div>
              <div>
                <span className={labelClass}>Mandatory List Query</span>
                <div className="flex items-center gap-2 py-2.5">
                  <Toggle
                    value={editingFilter.MandatoryListQuery}
                    onChange={(v) => updateFilter("MandatoryListQuery", v)}
                  />
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">
                    {editingFilter.MandatoryListQuery ? "On" : "Off"}
                  </span>
                </div>
              </div>
            </div>

            {/* Filter Edit Actions */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleSaveFilterEdit}
                className="rounded-full bg-purple-600 px-5 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors"
              >
                {editingFilterIndex === -1 ? "Add" : "Update"}
              </button>
              <button
                type="button"
                onClick={handleCancelFilterEdit}
                className="rounded-full border border-zinc-300 dark:border-zinc-700 px-5 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Save Filters */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleSaveFilters}
            disabled={isFilterPending}
            className="rounded-full bg-purple-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            {isFilterPending ? "Saving…" : "Save Filters"}
          </button>
          {filterSaved && (
            <span className="text-sm text-green-600 dark:text-green-400 font-medium">
              Filters saved!
            </span>
          )}
        </div>
      </div>
    </form>
  );
}



"use server";

import fs from "fs/promises";
import path from "path";

const TEMP_JSON_PATH = path.join(process.cwd(), "jsonfile", "temp.json");

export async function saveFormHeader(data: {
  Code: string;
  Title: string;
  FormType: string;
  IsAppBarVisible: boolean;
  Comments: string;
  ListKind: string;
  LoadingQuery: string;
  LineKey: string;
}) {
  const raw = await fs.readFile(TEMP_JSON_PATH, "utf-8");
  const json = JSON.parse(raw);

  json.Code = data.Code;
  json.Title = data.Title;
  json.FormType = data.FormType;
  json.IsAppBarVisible = data.IsAppBarVisible;
  json.Comments = data.Comments;
  json.ListKind = data.ListKind;
  json.LoadingQuery = data.LoadingQuery;
  json.LineKey = data.LineKey;

  await fs.writeFile(TEMP_JSON_PATH, JSON.stringify(json, null, 4), "utf-8");
}

export type AttributeContent = {
  AttributeNo: number;
  AttributeName: string;
  ColumnName: string;
  AttributeType: string;
  SuffixColumn: string;
  Label: string;
  FontSize: number;
  IsBold: boolean;
  IsItalic: boolean;
  ColorByColumn: string;
  GridMaximumWidth?: number;
  GridRowFontSize?: number;
  GridOverflow?: boolean;
};

export async function saveAttributesContent(data: AttributeContent[]) {
  const raw = await fs.readFile(TEMP_JSON_PATH, "utf-8");
  const json = JSON.parse(raw);
  json.AttributesContent = data;
  await fs.writeFile(TEMP_JSON_PATH, JSON.stringify(json, null, 4), "utf-8");
}

export type ButtonVariable = { key: string; value: string };

export type ButtonItem = {
  Enabled: string;
  ButtonImage: string;
  ButtonName: string;
  ButtonPreGoToJson: string;
  ButtonGoToJson: string;
  ButtonNextFormIsNewEntity: boolean;
  ButtonBackButtonEnabled: boolean;
  ButtonRefreshFormOnReturn: boolean;
  ButtonQuestion: string;
  ButtonIsPopup: boolean;
  Comments: string;
  ButtonNextFormVariables: ButtonVariable[];
};

export async function saveButtons(data: ButtonItem[]) {
  const raw = await fs.readFile(TEMP_JSON_PATH, "utf-8");
  const json = JSON.parse(raw);
  json.Button = data.map((btn) => {
    const vars: Record<string, string> = {};
    for (const { key, value } of btn.ButtonNextFormVariables) {
      if (key.trim()) vars[key.trim()] = value;
    }
    return { ...btn, ButtonNextFormVariables: vars };
  });
  await fs.writeFile(TEMP_JSON_PATH, JSON.stringify(json, null, 4), "utf-8");
}

export type FilterItem = {
  UniqueColumnCode: string;
  FilterLabel: string;
  ColumnName: string;
  FilterType: string;
  TextSearchWay: string;
  ListQuery: string;
  PreSelectedValue: string;
  MandatoryListQuery: boolean;
  Comments: string;
};

export async function saveFilters(data: FilterItem[]) {
  const raw = await fs.readFile(TEMP_JSON_PATH, "utf-8");
  const json = JSON.parse(raw);
  json.Filter = data;
  await fs.writeFile(TEMP_JSON_PATH, JSON.stringify(json, null, 4), "utf-8");
}

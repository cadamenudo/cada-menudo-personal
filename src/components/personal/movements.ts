import { kinds, type Kind } from "./categories";

type Row = { type: Kind; category: string; amount: number };
export type MovementGroup<T extends Row> = {
  key: string;
  kind: Kind;
  category: string;
  total: number;
  rows: T[];
};

/** Agrupa los movimientos por tipo y categoría, con el total de cada grupo. */
export function groupByCategory<T extends Row>(rows: T[]): MovementGroup<T>[] {
  const groups = new Map<string, MovementGroup<T>>();
  for (const row of rows) {
    const key = `${row.type}/${row.category}`;
    const group = groups.get(key) ?? {
      key,
      kind: row.type,
      category: row.category,
      total: 0,
      rows: [],
    };
    group.rows.push(row);
    group.total = Math.round((group.total + row.amount) * 100) / 100;
    groups.set(key, group);
  }
  return [...groups.values()].sort(
    (a, b) =>
      kinds.indexOf(a.kind) - kinds.indexOf(b.kind) || a.category.localeCompare(b.category, "es"),
  );
}

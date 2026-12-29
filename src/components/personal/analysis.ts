import { formatMoney, type CurrencyCode } from "./currencies";
import type { Kind } from "./categories";

/** Solo presentación: redondea al entero más cercano, con .50 hacia arriba. */
export const analysisMoney = (amount: number, code: CurrencyCode = "USD") =>
  formatMoney(amount, code, true);

type Row = { type: Kind; category: string; subcategory: string; amount: number };
/** Parte del total de los meses mostrados; sin datos, cero. */
export const monthlyShare = (amount: number, total: number) => (total > 0 ? amount / total : 0);
export type Slice = {
  name: string;
  total: number;
  /** Parte del total, de 0 a 1. */ share: number;
};

/**
 * Reparte los movimientos de un tipo por categoría o, si se da una categoría,
 * por sus subcategorías; de mayor a menor importe.
 */
export function breakdown(rows: Row[], kind: Kind, category?: string): Slice[] {
  const sums = new Map<string, number>();
  for (const r of rows) {
    if (r.type !== kind || (category !== undefined && r.category !== category)) continue;
    const key = category === undefined ? r.category : r.subcategory;
    sums.set(key, (sums.get(key) ?? 0) + r.amount);
  }
  const all = [...sums.values()].reduce((a, b) => a + b, 0);
  return [...sums.entries()]
    .map(([name, total]) => ({
      name,
      total: Math.round(total * 100) / 100,
      share: all > 0 ? total / all : 0,
    }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, "es"));
}

/**
 * Con muchas porciones, deja las principales y agrupa el resto en «Otras».
 * No agrupa una sola porción: no ahorraría espacio.
 */
export function groupSlices(slices: Slice[], limit = 6) {
  if (slices.length <= limit + 1) return { shown: slices, rest: [], others: null };
  const rest = slices.slice(limit);
  return {
    shown: slices.slice(0, limit),
    rest,
    others: {
      name: "Otras",
      total: Math.round(rest.reduce((sum, s) => sum + s.total, 0) * 100) / 100,
      share: rest.reduce((sum, s) => sum + s.share, 0),
    },
  };
}

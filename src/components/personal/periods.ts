/** Fecha de «hoy» en la propuesta: los datos de ejemplo llegan hasta este día. */
export const TODAY = "2026-12-15";
export const FIRST_MONTH = "2026-01";
export const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
export type PeriodSearch = { periodo?: string; mes?: string; desde?: string; hasta?: string };
export type Range = { from: string; to: string };
export type Period = Range & {
  key: "mes" | "3m" | "anio" | "fechas";
  /** Mes mostrado cuando el periodo es un solo mes (AAAA-MM). */
  month: string | null;
  label: string;
  /** Meses del periodo que ya han empezado, para calcular el promedio mensual. */
  months: number;
  /** Tramo anterior comparable, o null si no hay con qué comparar. */
  previous: (Range & { label: string }) | null;
};
export type Totals = { ingreso: number; gasto: number; ahorro: number };

const two = (n: number) => String(n).padStart(2, "0");
const parts = (iso: string) => ({
  year: Number(iso.slice(0, 4)),
  month: Number(iso.slice(5, 7)),
  day: Number(iso.slice(8, 10)),
});
const monthIndex = (ym: string) => parts(ym).year * 12 + parts(ym).month - 1;
export function addMonths(ym: string, n: number) {
  const index = monthIndex(ym) + n;
  return `${Math.floor(index / 12)}-${two((index % 12) + 1)}`;
}
const lastDay = (ym: string) => new Date(Date.UTC(parts(ym).year, parts(ym).month, 0)).getUTCDate();
const monthRange = (ym: string): Range => ({ from: `${ym}-01`, to: `${ym}-${two(lastDay(ym))}` });
export const monthName = (ym: string) => MONTHS[parts(ym).month - 1] ?? "";
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const short = (ym: string) => monthName(ym).slice(0, 3);
export const formatDay = (iso: string) => `${parts(iso).day} ${short(iso)}`;
export const formatDate = (iso: string) =>
  `${two(parts(iso).day)}/${two(parts(iso).month)}/${parts(iso).year}`;
const isMonth = (v: unknown): v is string =>
  typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const isDay = (v: unknown): v is string =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** El tramo anterior termina el mismo día del mes cuando el periodo aún no ha acabado. */
function previousRange(first: string, last: string, today: string): Range & { capped: boolean } {
  const length = monthIndex(last) - monthIndex(first) + 1;
  const prevFirst = addMonths(first, -length);
  const prevLast = addMonths(last, -length);
  const capped = monthRange(last).to > today;
  const day = Math.min(parts(today).day, lastDay(prevLast));
  return {
    from: `${prevFirst}-01`,
    to: capped ? `${prevLast}-${two(day)}` : monthRange(prevLast).to,
    capped,
  };
}

export function resolvePeriod(search: PeriodSearch, today = TODAY): Period {
  const current = today.slice(0, 7);
  const year = current.slice(0, 4);
  if (search.periodo === "3m") {
    const first = addMonths(current, -2);
    const prev = previousRange(first, current, today);
    return {
      key: "3m",
      month: null,
      from: `${first}-01`,
      to: monthRange(current).to,
      label: `Últimos 3 meses · ${short(first)} – ${short(current)} ${year}`,
      months: 3,
      previous: {
        from: prev.from,
        to: prev.to,
        label: `los tres meses anteriores${prev.capped ? " a estas mismas fechas" : ""}`,
      },
    };
  }
  if (search.periodo === "anio")
    return {
      key: "anio",
      month: null,
      from: `${year}-01-01`,
      to: `${year}-12-31`,
      label: `Este año · ${year}`,
      months: parts(current).month,
      previous: null,
    };
  if (
    search.periodo === "fechas" &&
    isDay(search.desde) &&
    isDay(search.hasta) &&
    search.desde <= search.hasta
  )
    return {
      key: "fechas",
      month: null,
      from: search.desde,
      to: search.hasta,
      label: `Del ${formatDay(search.desde)} al ${formatDay(search.hasta)} ${search.hasta.slice(0, 4)}`,
      months: monthIndex(search.hasta) - monthIndex(search.desde) + 1,
      previous: null,
    };
  const month = isMonth(search.mes) && search.mes <= current ? search.mes : current;
  const prev = previousRange(month, month, today);
  return {
    key: "mes",
    month,
    ...monthRange(month),
    label: `${capital(monthName(month))} ${month.slice(0, 4)}`,
    months: 1,
    previous: {
      from: prev.from,
      to: prev.to,
      label: `${monthName(addMonths(month, -1))}${prev.capped ? " a estas mismas fechas" : ""}`,
    },
  };
}
export const inRange = (date: string, range: Range) => date >= range.from && date <= range.to;
export function totals(rows: { type: keyof Totals; amount: number }[]): Totals {
  const sum: Totals = { ingreso: 0, gasto: 0, ahorro: 0 };
  for (const row of rows) sum[row.type] += row.amount;
  return sum;
}
/** Totales de cada mes del periodo, para la gráfica. */
export function byMonth(
  rows: { type: keyof Totals; amount: number; date: string }[],
  range: Range,
) {
  const first = range.from.slice(0, 7);
  const count = monthIndex(range.to) - monthIndex(first) + 1;
  return Array.from({ length: count }, (_, i) => {
    const month = addMonths(first, i);
    return {
      month,
      label: short(month),
      ...totals(rows.filter((r) => r.date.startsWith(month) && inRange(r.date, range))),
    };
  });
}

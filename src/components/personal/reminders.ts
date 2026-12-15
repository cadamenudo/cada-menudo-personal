import { ME } from "./people";

export type Repeat = "" | "semanal" | "quincenal" | "mensual" | "anual";
export const repeatLabel: Record<Repeat, string> = {
  "": "No se repite",
  semanal: "Cada semana",
  quincenal: "Cada 15 días",
  mensual: "Cada mes",
  anual: "Cada año",
};
export const repeats = Object.keys(repeatLabel) as Repeat[];
export type Reminder = {
  id: string;
  title: string;
  note: string;
  /** Fecha en que toca, en formato AAAA-MM-DD. */
  date: string;
  repeat: Repeat;
  /** Con importe es un pago y se registra como gasto; sin importe es una tarea. */
  amount: number | null;
  category: string;
  subcategory: string;
  person: string;
  /** Fecha en que se completó; vacío mientras está pendiente. */
  done: string;
  /** En los que se repiten, la última vez que se completó. */
  last: string;
};
export type ReminderInput = Pick<
  Reminder,
  "title" | "note" | "date" | "repeat" | "amount" | "category" | "subcategory" | "person"
>;

const seed = (
  id: string,
  title: string,
  date: string,
  repeat: Repeat = "",
  amount: number | null = null,
  category = "",
  subcategory = "",
  note = "",
): Reminder => ({
  id,
  title,
  date,
  repeat,
  amount,
  category,
  subcategory,
  note,
  person: ME,
  done: "",
  last: "",
});
/** Ejemplos alrededor del «hoy» de la propuesta (15 de diciembre de 2026). */
export const initialReminders: Reminder[] = [
  seed(
    "banco",
    "Llamar al banco",
    "2026-12-12",
    "",
    null,
    "",
    "",
    "Preguntar por la tarjeta nueva",
  ),
  seed("presupuesto", "Revisar el presupuesto de enero", "2026-12-15"),
  seed(
    "internet",
    "Internet de casa",
    "2026-12-20",
    "mensual",
    45,
    "Telecomunicaciones",
    "Internet",
  ),
  seed("streaming", "Streaming", "2026-12-20", "mensual", 15, "Entretenimiento", "Streaming"),
  seed("seguro", "Seguro del auto", "2026-12-22", "mensual", 110, "Seguros", "Auto"),
  seed("alquiler", "Alquiler", "2027-01-01", "mensual", 900, "Casa", "Hipoteca / Alquiler"),
  { ...seed("licencia", "Renovar la licencia de conducir", "2026-12-03"), done: "2026-12-03" },
];

const two = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => d.toISOString().slice(0, 10);
const utc = (date: string) => new Date(`${date}T00:00:00Z`);
export function validDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = utc(date);
  return Number.isFinite(parsed.getTime()) && iso(parsed) === date;
}
const cents = (n: number) => Math.round(n * 100) / 100;
const positiveMoney = (n: number) => Number.isFinite(n) && n > 0 && cents(n) === n;

/** Días entre hoy y la fecha: negativo si ya pasó. */
export const daysUntil = (date: string, today: string) =>
  Math.round((utc(date).getTime() - utc(today).getTime()) / 86_400_000);

/** La siguiente vez que toca. Si el mes no tiene ese día, se usa su último día. */
export function nextDate(date: string, repeat: Repeat) {
  const d = utc(date);
  if (repeat === "semanal" || repeat === "quincenal") {
    d.setUTCDate(d.getUTCDate() + (repeat === "semanal" ? 7 : 15));
    return iso(d);
  }
  if (repeat === "") return date;
  const months = d.getUTCFullYear() * 12 + d.getUTCMonth() + (repeat === "mensual" ? 1 : 12);
  const year = Math.floor(months / 12);
  const month = months % 12;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return `${year}-${two(month + 1)}-${two(Math.min(d.getUTCDate(), last))}`;
}

export const isPayment = (r: Pick<Reminder, "amount">): r is { amount: number } =>
  r.amount !== null;

export function makeReminder(input: ReminderInput, id: string): Reminder | null {
  const title = input.title.trim();
  if (!title || title.length > 60 || !validDate(input.date)) return null;
  if (input.amount !== null) {
    if (!positiveMoney(input.amount) || !input.category || !input.subcategory) return null;
    return { ...input, title, note: input.note.trim(), id, done: "", last: "" };
  }
  // Una tarea no guarda categoría: no crea ningún gasto.
  return {
    ...input,
    title,
    note: input.note.trim(),
    category: "",
    subcategory: "",
    id,
    done: "",
    last: "",
  };
}

/** Completar: el que se repite pasa a su siguiente fecha; el que no, queda hecho. */
export function complete(r: Reminder, today: string): Reminder {
  if (r.done) return r;
  return r.repeat === ""
    ? { ...r, done: today }
    : { ...r, date: nextDate(r.date, r.repeat), last: today };
}
export const reopen = (r: Reminder): Reminder => ({ ...r, done: "" });

/** El gasto que crea «Registrar pago»; una tarea o un recordatorio ya hecho no crea nada. */
export function paymentMovement(r: Reminder) {
  if (r.done || r.amount === null) return null;
  return {
    name: r.title,
    category: r.category,
    subcategory: r.subcategory,
    amount: r.amount,
    type: "gasto" as const,
    person: r.person,
  };
}

export function groupReminders(list: Reminder[], today: string) {
  const pending = list
    .filter((r) => !r.done)
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
  return {
    vencidos: pending.filter((r) => r.date < today),
    hoy: pending.filter((r) => r.date === today),
    proximos: pending.filter((r) => r.date > today),
    completados: list.filter((r) => r.done).sort((a, b) => b.done.localeCompare(a.done)),
  };
}
/** Lo que pide atención ya: vencidos y de hoy. Es lo que cuenta la campana. */
export function needsAttention(list: Reminder[], today: string) {
  const groups = groupReminders(list, today);
  return [...groups.vencidos, ...groups.hoy];
}
/** Total de pagos pendientes que tocan hasta dentro de `days` días, vencidos incluidos. */
export const paymentsDue = (list: Reminder[], today: string, days = 30) =>
  cents(
    list
      .filter((r) => !r.done && daysUntil(r.date, today) <= days)
      .reduce((sum, r) => sum + (r.amount ?? 0), 0),
  );

export function dueLabel(date: string, today: string) {
  const days = daysUntil(date, today);
  if (days === 0) return "Hoy";
  if (days === 1) return "Mañana";
  if (days === -1) return "Ayer";
  return days > 0 ? `En ${days} días` : `Hace ${-days} días`;
}

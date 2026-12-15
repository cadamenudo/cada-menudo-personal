// Solo familia directa: pareja e hijos.
export type Relation = "titular" | "pareja" | "hijo";
/** Edad desde la que un hijo podrá tener acceso propio (supervisado). */
export const OWN_ACCESS_AGE = 15;
export type Person = { id: string; name: string; relation: Relation };

/** El titular: a quien corresponde un movimiento si no se dice otra cosa. */
export const ME = "yo";
/** Lo que es de varios no es una persona: se cuenta una sola vez, como «Compartido». */
export const SHARED = "compartido";
/** Valor del filtro para ver a todos; explícito porque el filtro se conserva entre pantallas. */
export const EVERYONE = "todos";

export const relationLabel: Record<Relation, string> = {
  titular: "Administrador principal",
  pareja: "Pareja",
  hijo: "Hijo o hija",
};
export const initialPeople: Person[] = [
  { id: ME, name: "Yo", relation: "titular" },
  { id: "pareja", name: "Pareja", relation: "pareja" },
  { id: "hijo", name: "Hijo", relation: "hijo" },
];

/** Nombre que se muestra para la persona asignada a un movimiento. */
export const personName = (people: Person[], id: string) =>
  id === SHARED ? "Compartido" : (people.find((p) => p.id === id)?.name ?? "Compartido");

/** El filtro pedido en la dirección, o null si hay que ver a todos. */
export const personFilter = (value: string | undefined, people: Person[]) =>
  value === SHARED || people.some((p) => p.id === value) ? (value ?? null) : null;

/** Los movimientos de una persona (o los compartidos); sin filtro, todos. */
export const forPerson = <T extends { person: string }>(rows: T[], who: string | null) =>
  who === null ? rows : rows.filter((r) => r.person === who);

export type PersonSpend = { id: string; name: string; total: number };
/**
 * Gasto por persona más lo compartido. Cada gasto cuenta una sola vez,
 * así que las partes siempre suman el total de la familia.
 */
export function spendByPerson(
  rows: { type: string; person: string; amount: number }[],
  people: Person[],
): PersonSpend[] {
  const known = new Set(people.map((p) => p.id));
  const sums = new Map<string, number>();
  for (const r of rows) {
    if (r.type !== "gasto") continue;
    const key = known.has(r.person) ? r.person : SHARED;
    sums.set(key, (sums.get(key) ?? 0) + r.amount);
  }
  return [...people.map((p) => p.id), SHARED].map((id) => ({
    id,
    name: personName(people, id),
    total: Math.round((sums.get(id) ?? 0) * 100) / 100,
  }));
}

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const words: Partial<Record<Relation, string[]>> = {
  pareja: ["pareja", "esposa", "esposo", "marido", "novia", "novio"],
  hijo: ["hijo", "hija", "nene", "nena"],
};
const says = (phrase: string, word: string) =>
  new RegExp(`\\b${word.replace(/[^a-z0-9 ]/g, "")}\\b`).test(phrase);

/** A quién corresponde una frase dictada; si no nombra a nadie, al titular. */
export function personFromText(text: string, people: Person[]): string {
  const phrase = plain(text);
  for (const p of people) {
    if (p.id === ME) continue;
    const names = [plain(p.name), ...(words[p.relation] ?? [])].filter((w) => w.trim() !== "");
    if (names.some((w) => says(phrase, w))) return p.id;
  }
  return ["familia", "compartido", "todos"].some((w) => says(phrase, w)) ? SHARED : ME;
}

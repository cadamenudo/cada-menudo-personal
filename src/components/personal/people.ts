// Solo familia directa: pareja e hijos.
export type Relation = "titular" | "pareja" | "hijo";
/** Edad desde la que un hijo podrá tener acceso propio (supervisado). */
export const OWN_ACCESS_AGE = 15;
/** Sin acceso (lo maneja el titular), invitada, o con su propia entrada a la app. */
export type Access = "perfil" | "pendiente" | "activo";
/** Cómo maneja el dinero la pareja: todo a la vista de los dos, o cada quien lo suyo. */
export type Sharing = "todo" | "separado";
export type Person = {
  id: string;
  name: string;
  relation: Relation;
  access: Access;
  /** Edad, solo para hijos. */
  age?: number;
  /** Correo o teléfono al que se envió la invitación. */
  contact?: string;
};

/** El titular: a quien corresponde un movimiento si no se dice otra cosa. */
export const ME = "yo";
/** Lo que es de varios no es una persona: se cuenta una sola vez, como «Compartido». */
export const SHARED = "compartido";
/** Valor del filtro para ver a todos; explícito porque el filtro se conserva entre pantallas. */
export const EVERYONE = "todos";

export const relationLabel: Record<Relation, string> = {
  titular: "Tú",
  pareja: "Pareja",
  hijo: "Hijo o hija",
};
export const initialPeople: Person[] = [
  { id: ME, name: "Yo", relation: "titular", access: "activo" },
];

/** Cambia solo el nombre, conservando la identidad, los movimientos y el acceso. */
export function renamePerson(people: Person[], id: string, value: string): Person[] {
  const name = value.trim();
  if (!name || name.length > 30 || people.some((p) => p.id !== id && p.name.toLowerCase() === name.toLowerCase())) return people;
  return people.map((p) => p.id === id ? { ...p, name } : p);
}

/** Puede tener acceso propio la pareja, y un hijo desde los 15 años. */
export const canHaveAccess = (p: Person) =>
  p.relation === "pareja" || (p.relation === "hijo" && (p.age ?? 0) >= OWN_ACCESS_AGE);

/** El papel de cada persona, tal como se muestra en Mi familia. */
export function roleLabel(p: Person, sharing: Sharing) {
  if (p.relation === "titular") return "Dueño de la cuenta";
  if (p.access === "pendiente") return "Invitación pendiente";
  if (p.access === "perfil") return "Perfil sin acceso";
  if (p.relation === "hijo") return "Acceso propio supervisado";
  return sharing === "todo" ? "Comparte todo y administra" : "Cada quien lo suyo";
}

/** Los adultos con acceso cuyo dinero personal no ve quien mira, si cada quien lleva lo suyo. */
const hiddenFrom = (viewer: Person, people: Person[], sharing: Sharing) =>
  sharing === "todo"
    ? []
    : people
        .filter((p) => p.id !== viewer.id && p.relation !== "hijo" && p.access === "activo")
        .map((p) => p.id);

/**
 * Lo que ve cada quien: un hijo, solo lo suyo; los adultos, todo si comparten todo,
 * y si no, lo propio, lo compartido y lo de los hijos.
 */
export function visibleTo<T extends { person: string }>(
  rows: T[],
  viewerId: string,
  people: Person[],
  sharing: Sharing,
): T[] {
  const viewer = people.find((p) => p.id === viewerId);
  if (!viewer) return rows;
  if (viewer.relation === "hijo") return rows.filter((r) => r.person === viewer.id);
  const hidden = hiddenFrom(viewer, people, sharing);
  return rows.filter((r) => !hidden.includes(r.person));
}

/** Las personas entre las que puede elegir quien mira. */
export function visiblePeople(people: Person[], viewerId: string, sharing: Sharing): Person[] {
  const viewer = people.find((p) => p.id === viewerId);
  if (!viewer) return people;
  if (viewer.relation === "hijo") return [viewer];
  const hidden = hiddenFrom(viewer, people, sharing);
  return people.filter((p) => !hidden.includes(p.id));
}

/** Un correo o un teléfono de al menos siete dígitos. */
export const validContact = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) || value.replace(/\D/g, "").length >= 7;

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
  withShared = true,
): PersonSpend[] {
  const known = new Set(people.map((p) => p.id));
  const sums = new Map<string, number>();
  for (const r of rows) {
    if (r.type !== "gasto") continue;
    const key = known.has(r.person) ? r.person : SHARED;
    sums.set(key, (sums.get(key) ?? 0) + r.amount);
  }
  return [...people.map((p) => p.id), ...(withShared ? [SHARED] : [])].map((id) => ({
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

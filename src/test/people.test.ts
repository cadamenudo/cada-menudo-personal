import { describe, expect, it } from "vitest";
import {
  forPerson,
  initialPeople,
  renamePerson,
  canHaveAccess,
  ME,
  personFilter,
  personFromText,
  SHARED,
  spendByPerson,
  validContact,
  visiblePeople,
  visibleTo,
  type Person,
} from "../components/personal/people";

const rows = [
  { type: "gasto", person: "yo", amount: 50 },
  { type: "gasto", person: "pareja", amount: 80 },
  { type: "gasto", person: SHARED, amount: 150 },
  { type: "gasto", person: "hijo", amount: 40 },
  { type: "ingreso", person: "yo", amount: 2800 },
];
const family: Person[] = [
  ...initialPeople,
  { id: "pareja", name: "Pareja", relation: "pareja", access: "perfil" },
  { id: "hijo", name: "Hijo", relation: "hijo", access: "perfil", age: 16 },
];
describe("personas", () => {
  it("permite cambiar el nombre del dueño y familiares sin cambiar su identidad ni acceso", () => {
    const renamed = renamePerson(renamePerson(family, ME, " Luis "), "pareja", "Ana");
    expect(renamed[0]).toEqual({ ...family[0], name: "Luis" });
    expect(renamed[1]).toEqual({ ...family[1], name: "Ana" });
    expect(personFromText("Compra para Ana", renamed)).toBe("pareja");
  });
  it("no admite nombres vacíos, demasiado largos o repetidos", () => {
    for (const name of [" ", "a".repeat(31), " pareja "]) {
      expect(renamePerson(family, ME, name)).toBe(family);
    }
  });
  it("empieza solo con el dueño, sin familiares precargados", () => {
    expect(initialPeople).toEqual([
      { id: ME, name: "Yo", relation: "titular", access: "activo" },
    ]);
  });
  it("sin filtro muestra todo y con filtro solo lo de esa persona", () => {
    expect(forPerson(rows, null)).toHaveLength(5);
    expect(forPerson(rows, "pareja").map((r) => r.amount)).toEqual([80]);
    expect(forPerson(rows, SHARED).map((r) => r.amount)).toEqual([150]);
  });
  it("cuenta cada gasto una sola vez: las partes suman el total familiar", () => {
    const parts = spendByPerson(rows, family);
    expect(parts.map((p) => [p.id, p.total])).toEqual([
      ["yo", 50],
      ["pareja", 80],
      ["hijo", 40],
      [SHARED, 150],
    ]);
    expect(parts.reduce((sum, p) => sum + p.total, 0)).toBe(320);
  });
  it("lo de una persona que ya no existe pasa a compartido", () => {
    const parts = spendByPerson([{ type: "gasto", person: "abuela", amount: 30 }], initialPeople);
    expect(parts.at(-1)).toEqual({ id: SHARED, name: "Compartido", total: 30 });
  });
  it("asigna al titular si la frase no nombra a nadie", () => {
    expect(personFromText("Gasté 25 dólares en gasolina", initialPeople)).toBe(ME);
  });
  it("reconoce a la persona o lo compartido en la frase", () => {
    expect(personFromText("Gasté 120 en unos zapatos para mi hijo", family)).toBe("hijo");
    expect(personFromText("Cena con mi esposa, 80 dólares", family)).toBe("pareja");
    expect(personFromText("150 de supermercado para la familia", initialPeople)).toBe(SHARED);
  });
  it("un filtro desconocido equivale a ver a todos", () => {
    expect(personFilter("todos", initialPeople)).toBeNull();
    expect(personFilter(undefined, initialPeople)).toBeNull();
    expect(personFilter("hijo", family)).toBe("hijo");
  });
});

const withAccess: Person[] = family.map((p) => ({ ...p, access: "activo" }));
const ids = (list: { person: string }[]) => list.map((r) => r.person);
describe("accesos de la familia", () => {
  it("da acceso propio a la pareja y a un hijo desde los 15 años", () => {
    const child = (age: number): Person => ({
      id: "h",
      name: "H",
      relation: "hijo",
      access: "perfil",
      age,
    });
    expect(canHaveAccess(child(14))).toBe(false);
    expect(canHaveAccess(child(15))).toBe(true);
    expect(canHaveAccess({ id: "p", name: "P", relation: "pareja", access: "perfil" })).toBe(true);
  });
  it("si comparten todo, los dos adultos ven todo", () => {
    expect(visibleTo(rows, "pareja", withAccess, "todo")).toHaveLength(5);
    expect(visibleTo(rows, ME, withAccess, "todo")).toHaveLength(5);
  });
  it("si cada quien lleva lo suyo, no ven lo personal del otro pero sí lo compartido y lo de los hijos", () => {
    expect(ids(visibleTo(rows, "pareja", withAccess, "separado"))).toEqual([
      "pareja",
      SHARED,
      "hijo",
    ]);
    expect(ids(visibleTo(rows, ME, withAccess, "separado"))).toEqual(["yo", SHARED, "hijo", "yo"]);
    expect(visiblePeople(withAccess, "pareja", "separado").map((p) => p.id)).toEqual([
      "pareja",
      "hijo",
    ]);
  });
  it("el titular sigue viendo lo de la pareja mientras sea un perfil sin acceso", () => {
    expect(visibleTo(rows, ME, family, "separado")).toHaveLength(5);
  });
  it("un hijo ve solo lo suyo, compartan o no los padres", () => {
    expect(ids(visibleTo(rows, "hijo", withAccess, "todo"))).toEqual(["hijo"]);
    expect(visiblePeople(withAccess, "hijo", "todo").map((p) => p.id)).toEqual(["hijo"]);
  });
  it("acepta un correo o un teléfono para la invitación", () => {
    expect(validContact("ana@correo.com")).toBe(true);
    expect(validContact("+1 787 555 0101")).toBe(true);
    expect(validContact("ana")).toBe(false);
  });
});

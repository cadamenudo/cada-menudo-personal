import { describe, expect, it } from "vitest";
import {
  forPerson,
  initialPeople,
  ME,
  personFilter,
  personFromText,
  SHARED,
  spendByPerson,
} from "../components/personal/people";

const rows = [
  { type: "gasto", person: "yo", amount: 50 },
  { type: "gasto", person: "pareja", amount: 80 },
  { type: "gasto", person: SHARED, amount: 150 },
  { type: "gasto", person: "hijo", amount: 40 },
  { type: "ingreso", person: "yo", amount: 2800 },
];
describe("personas", () => {
  it("sin filtro muestra todo y con filtro solo lo de esa persona", () => {
    expect(forPerson(rows, null)).toHaveLength(5);
    expect(forPerson(rows, "pareja").map((r) => r.amount)).toEqual([80]);
    expect(forPerson(rows, SHARED).map((r) => r.amount)).toEqual([150]);
  });
  it("cuenta cada gasto una sola vez: las partes suman el total familiar", () => {
    const parts = spendByPerson(rows, initialPeople);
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
    expect(personFromText("Gasté 120 en unos zapatos para mi hijo", initialPeople)).toBe("hijo");
    expect(personFromText("Cena con mi esposa, 80 dólares", initialPeople)).toBe("pareja");
    expect(personFromText("150 de supermercado para la familia", initialPeople)).toBe(SHARED);
  });
  it("un filtro desconocido equivale a ver a todos", () => {
    expect(personFilter("todos", initialPeople)).toBeNull();
    expect(personFilter(undefined, initialPeople)).toBeNull();
    expect(personFilter("hijo", initialPeople)).toBe("hijo");
  });
});

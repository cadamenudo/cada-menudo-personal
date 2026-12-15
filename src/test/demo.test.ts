import { describe, expect, it } from "vitest";
import { available, initialMovements, validAmount } from "../components/personal/demo";
import { initialPeople, SHARED } from "../components/personal/people";
describe("registro de ejemplo", () => {
  it("asigna los ejemplos al dueño o a compartido, nunca a familiares que aún no existen", () => {
    const people = new Set(initialPeople.map((p) => p.id));
    expect(initialMovements.every((m) => m.person === SHARED || people.has(m.person))).toBe(true);
  });
  it("permite importes positivos", () => {
    expect(validAmount("12.50")).toBe(true);
  });
  it("rechaza importes vacíos, cero, negativos y no numéricos", () => {
    for (const value of ["", "0", "-1", "texto", "Infinity"])
      expect(validAmount(value)).toBe(false);
  });
});
describe("disponible del mes", () => {
  it("resta los gastos y el ahorro de los ingresos", () => {
    expect(available(3200, 1485.9, 450)).toBeCloseTo(1264.1);
  });
});

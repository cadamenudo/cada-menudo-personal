import { describe, expect, it } from "vitest";
import { validAmount } from "../components/personal/demo";
describe("registro de ejemplo", () => {
  it("permite importes positivos", () => {
    expect(validAmount("12.50")).toBe(true);
  });
  it("rechaza importes vacíos, cero, negativos y no numéricos", () => {
    for (const value of ["", "0", "-1", "texto", "Infinity"])
      expect(validAmount(value)).toBe(false);
  });
});

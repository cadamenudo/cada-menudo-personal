import { describe, expect, it } from "vitest";
import { initialCategories } from "@/components/personal/categories";
import { parseDictation, receiptProblem } from "@/components/personal/dictation";

describe("parseDictation", () => {
  it("saca importe, descripción y subcategoría de un gasto dictado", () => {
    const result = parseDictation("Gasté 25 dólares en gasolina", initialCategories);
    expect(result).toMatchObject({ type: "gasto", amount: 25, name: "Gasolina" });
    expect(result.subId).not.toBeNull();
  });
  it("reconoce ingresos y ahorro por sus palabras", () => {
    expect(parseDictation("Cobré 300,50 por un trabajo", initialCategories)).toMatchObject({
      type: "ingreso",
      amount: 300.5,
      name: "Un trabajo",
    });
    expect(parseDictation("Ahorré 100 para vacaciones", initialCategories).type).toBe("ahorro");
  });
  it("deja el importe vacío cuando la frase no trae número", () => {
    expect(parseDictation("Compré pan", initialCategories).amount).toBeNull();
  });
});

describe("receiptProblem", () => {
  it("acepta fotos y PDF de hasta 10 MB y rechaza lo demás", () => {
    expect(receiptProblem({ type: "image/jpeg", size: 2_000_000 })).toBeNull();
    expect(receiptProblem({ type: "application/pdf", size: 10 * 1024 * 1024 })).toBeNull();
    expect(receiptProblem({ type: "text/plain", size: 10 })).not.toBeNull();
    expect(receiptProblem({ type: "image/png", size: 10 * 1024 * 1024 + 1 })).not.toBeNull();
  });
});

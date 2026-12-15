import { describe, expect, it } from "vitest";
import {
  currencies,
  currencyFor,
  currencySearch,
  formatMoney,
} from "@/components/personal/currencies";
import { analysisMoney } from "@/components/personal/analysis";

describe("monedas facilitadas por el equipo", () => {
  it.each(currencies)(
    "muestra el símbolo de $code sin convertir el importe",
    ({ code, symbol }) => {
      expect(formatMoney(1234.56, code)).toBe(`${symbol}1,234.56`);
    },
  );
  it("conserva el redondeo de Análisis con la moneda seleccionada", () => {
    expect(analysisMoney(114.49, "EUR")).toBe("€114");
    expect(analysisMoney(114.5, "DOP")).toBe("RD$115");
  });
  it("encuentra monedas por código, nombre sin acentos y símbolo", () => {
    expect(currencySearch("peruano").map((c) => c.code)).toEqual(["PEN"]);
    expect(currencySearch("eur").map((c) => c.code)).toEqual(["EUR"]);
    expect(currencySearch("₡").map((c) => c.code)).toEqual(["CRC"]);
  });
  it("mantiene USD como moneda inicial y separa el signo del símbolo", () => {
    expect(currencyFor("invalida").code).toBe("USD");
    expect(formatMoney(-12.5, "PEN")).toBe("−S/12.50");
  });
});

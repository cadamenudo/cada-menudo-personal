import { describe, expect, it } from "vitest";
import { byMonth, resolvePeriod, totals } from "../components/personal/periods";

const today = "2026-12-15";
describe("periodos", () => {
  it("por defecto muestra el mes en curso", () => {
    expect(resolvePeriod({}, today)).toMatchObject({ from: "2026-12-01", to: "2026-12-31" });
  });
  it("mes anterior es noviembre completo", () => {
    const p = resolvePeriod({ periodo: "mes", mes: "2026-11" }, today);
    expect(p).toMatchObject({ from: "2026-11-01", to: "2026-11-30", months: 1 });
  });
  it("últimos tres meses incluye el mes en curso y los dos anteriores", () => {
    const p = resolvePeriod({ periodo: "3m" }, today);
    expect(p).toMatchObject({ from: "2026-10-01", to: "2026-12-31", months: 3 });
  });
  it("el año en curso va de enero a diciembre", () => {
    const p = resolvePeriod({ periodo: "anio" }, today);
    expect(p).toMatchObject({ from: "2026-01-01", to: "2026-12-31", months: 12 });
  });
  it("compara un periodo sin terminar con el mismo tramo anterior", () => {
    expect(resolvePeriod({}, today).previous).toMatchObject({
      from: "2026-11-01",
      to: "2026-11-15",
    });
    expect(resolvePeriod({ periodo: "3m" }, today).previous).toMatchObject({
      from: "2026-07-01",
      to: "2026-09-15",
    });
    expect(resolvePeriod({ periodo: "mes", mes: "2026-11" }, today).previous).toMatchObject({
      from: "2026-10-01",
      to: "2026-10-31",
    });
  });
  it("ignora fechas inválidas o invertidas y vuelve al mes en curso", () => {
    const p = resolvePeriod({ periodo: "fechas", desde: "2026-12-10", hasta: "2026-11-01" }, today);
    expect(p.key).toBe("mes");
    expect(resolvePeriod({ periodo: "mes", mes: "2027-03" }, today).month).toBe("2026-12");
  });
  it("suma por tipo y por mes", () => {
    const rows = [
      { type: "ingreso" as const, amount: 100, date: "2026-10-05" },
      { type: "gasto" as const, amount: 40, date: "2026-10-09" },
      { type: "ahorro" as const, amount: 10, date: "2026-11-02" },
    ];
    expect(totals(rows)).toEqual({ ingreso: 100, gasto: 40, ahorro: 10 });
    const months = byMonth(rows, { from: "2026-10-01", to: "2026-12-31" });
    expect(months.map((m) => [m.month, m.ingreso, m.gasto, m.ahorro])).toEqual([
      ["2026-10", 100, 40, 0],
      ["2026-11", 0, 0, 10],
      ["2026-12", 0, 0, 0],
    ]);
  });
});

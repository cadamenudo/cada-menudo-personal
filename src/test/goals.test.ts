import { describe, expect, it } from "vitest";
import { contribute, goalProgress, makeGoal } from "../components/personal/goals";

const input = { title: "  Viaje  ", total: 500, date: "", person: "yo" };
describe("metas y aportes", () => {
  it("crea una meta sin ahorro previo y con nombre limpio", () => {
    const goal = makeGoal(input, "viaje");
    expect(goal?.title).toBe("Viaje");
    expect(goal && goalProgress(goal)).toEqual({ saved: 0, remaining: 500, percent: 0 });
  });
  it("rechaza una meta sin nombre o con importe no válido", () => {
    expect(makeGoal({ ...input, title: " " }, "x")).toBeNull();
    for (const total of [0, -5, Infinity, NaN, 0.001])
      expect(makeGoal({ ...input, total }, "x")).toBeNull();
    expect(makeGoal({ ...input, date: "2026-02-30" }, "x")).toBeNull();
  });
  it("suma los aportes y calcula el porcentaje y lo que falta", () => {
    const goal = makeGoal(input, "viaje")!;
    const updated = contribute(goal, {
      id: "uno",
      amount: 125,
      date: "2026-12-15",
      note: " Ahorro ",
    });
    expect(goalProgress(updated)).toEqual({ saved: 125, remaining: 375, percent: 25 });
    expect(updated.contributions[0]?.note).toBe("Ahorro");
    expect(goalProgress(goal).saved).toBe(0);
  });
  it("conserva el ahorro al superar la meta sin pasar del 100 % ni mostrar faltante negativo", () => {
    const goal = makeGoal(input, "viaje")!;
    expect(
      goalProgress(contribute(goal, { id: "uno", amount: 600, date: "2026-12-15", note: "" })),
    ).toEqual({ saved: 600, remaining: 0, percent: 100 });
  });
  it("no admite aportes inválidos ni duplica el mismo aporte", () => {
    const goal = makeGoal(input, "viaje")!;
    for (const amount of [0, -1, Infinity, NaN, 1.005])
      expect(contribute(goal, { id: "x", amount, date: "2026-12-15", note: "" })).toBe(goal);
    expect(contribute(goal, { id: "x", amount: 10, date: "2026-02-30", note: "" })).toBe(goal);
    const contribution = { id: "uno", amount: 10, date: "2026-12-15", note: "" };
    const updated = contribute(goal, contribution);
    expect(contribute(updated, contribution)).toBe(updated);
  });
});

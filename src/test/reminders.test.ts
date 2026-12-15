import { describe, expect, it } from "vitest";
import {
  complete,
  dueLabel,
  groupReminders,
  initialReminders,
  makeReminder,
  needsAttention,
  nextDate,
  paymentMovement,
  paymentsDue,
  reopen,
} from "../components/personal/reminders";
import { initialCategories } from "../components/personal/categories";

const TODAY = "2026-12-15";
const task = {
  title: " Llamar ",
  note: "",
  date: TODAY,
  repeat: "" as const,
  amount: null,
  category: "Casa",
  subcategory: "Agua",
  person: "yo",
};
const pay = {
  ...task,
  title: "Internet",
  amount: 45,
  repeat: "mensual" as const,
  category: "Telecomunicaciones",
  subcategory: "Internet",
  date: "2026-12-20",
};

describe("recordatorios", () => {
  it("agrupa en vencidos, hoy y próximos, con los completados aparte", () => {
    const g = groupReminders(initialReminders, TODAY);
    expect(g.vencidos.map((r) => r.id)).toEqual(["banco"]);
    expect(g.hoy.map((r) => r.id)).toEqual(["presupuesto"]);
    expect(g.proximos.map((r) => r.id)).toEqual(["internet", "streaming", "seguro", "alquiler"]);
    expect(g.completados.map((r) => r.id)).toEqual(["licencia"]);
    expect(needsAttention(initialReminders, TODAY)).toHaveLength(2);
  });
  it("calcula la siguiente fecha según la repetición", () => {
    expect(nextDate("2026-12-20", "semanal")).toBe("2026-12-27");
    expect(nextDate("2026-12-20", "quincenal")).toBe("2027-01-04");
    expect(nextDate("2026-12-20", "mensual")).toBe("2027-01-20");
    expect(nextDate("2027-01-31", "mensual")).toBe("2027-02-28");
    expect(nextDate("2028-02-29", "anual")).toBe("2029-02-28");
  });
  it("una tarea sin repetición queda hecha y se puede reabrir", () => {
    const r = makeReminder(task, "a")!;
    expect(r.title).toBe("Llamar");
    expect(r.category).toBe("");
    const done = complete(r, TODAY);
    expect(done.done).toBe(TODAY);
    expect(complete(done, "2026-12-16")).toBe(done);
    expect(reopen(done).done).toBe("");
  });
  it("un recordatorio que se repite pasa a su siguiente fecha y sigue pendiente", () => {
    const r = complete(makeReminder(pay, "b")!, TODAY);
    expect(r).toMatchObject({ date: "2027-01-20", done: "", last: TODAY });
  });
  it("solo un pago pendiente crea un gasto, con su categoría e importe", () => {
    const r = makeReminder(pay, "b")!;
    expect(paymentMovement(r)).toEqual({
      name: "Internet",
      category: "Telecomunicaciones",
      subcategory: "Internet",
      amount: 45,
      type: "gasto",
      person: "yo",
    });
    expect(paymentMovement(makeReminder(task, "a")!)).toBeNull();
    expect(paymentMovement({ ...r, done: TODAY })).toBeNull();
  });
  it("rechaza nombre vacío, fecha no válida y pagos sin categoría o con importe no válido", () => {
    expect(makeReminder({ ...task, title: " " }, "x")).toBeNull();
    expect(makeReminder({ ...task, date: "2026-02-30" }, "x")).toBeNull();
    expect(makeReminder({ ...pay, category: "" }, "x")).toBeNull();
    for (const amount of [0, -1, NaN, 0.001])
      expect(makeReminder({ ...pay, amount }, "x")).toBeNull();
  });
  it("suma los pagos de los próximos 30 días y describe cuándo toca", () => {
    expect(paymentsDue(initialReminders, TODAY)).toBe(1070);
    expect(paymentsDue(initialReminders, TODAY, 7)).toBe(170);
    expect(dueLabel("2026-12-20", TODAY)).toBe("En 5 días");
    expect(dueLabel("2026-12-12", TODAY)).toBe("Hace 3 días");
    expect(dueLabel("2026-12-16", TODAY)).toBe("Mañana");
    expect(dueLabel(TODAY, TODAY)).toBe("Hoy");
  });
  it("los pagos de ejemplo usan categorías de gasto que existen", () => {
    for (const r of initialReminders.filter((x) => x.amount !== null)) {
      const cat = initialCategories.find((c) => c.kind === "gasto" && c.name === r.category);
      expect(
        cat?.subs.some((s) => s.name === r.subcategory),
        r.title,
      ).toBe(true);
    }
  });
});

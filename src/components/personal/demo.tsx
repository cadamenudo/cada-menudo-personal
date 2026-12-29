import { currencyFor, formatMoney, type Currency, type CurrencyCode } from "./currencies";
import { createContext, useContext, useState, type ReactNode } from "react";
import {
  initialCategories,
  mapSubs,
  type Category,
  type Kind,
  type Recurrence,
  type SubInput,
} from "./categories";
import { MONTHS, TODAY } from "./periods";
import { initialBudgets, type Budgets } from "./budgets";
import {
  initialGoals,
  makeGoal,
  contribute,
  type Goal,
  type GoalInput,
  type Contribution,
} from "./goals";
import {
  initialReminders,
  makeReminder,
  complete,
  reopen,
  paymentMovement,
  type Reminder,
  type ReminderInput,
} from "./reminders";
import {
  initialPeople,
  renamePerson,
  ME,
  SHARED,
  visiblePeople,
  visibleTo,
  type Access,
  type Person,
  type Relation,
  type Sharing,
} from "./people";
export type Movement = {
  id: number;
  name: string;
  category: string;
  subcategory: string;
  amount: number;
  type: Kind;
  /** Fecha en formato AAAA-MM-DD. */
  date: string;
  /** A quién corresponde: una persona de la familia o «compartido». */
  person: string;
  /** Frecuencia con la que la persona programó que se repita. */
  recurrence?: Recurrence;
  /** Recibo adjunto; en la propuesta solo vive en la memoria del navegador. */
  receipt?: { name: string; url: string };
};
export type MovementEdit = Partial<
  Pick<Movement, "name" | "amount" | "date" | "recurrence" | "person">
>;
// Datos de ejemplo de todo 2026, hasta el día de «hoy» de la propuesta.
const round = (n: number) => Math.round(n * 100) / 100;
const yearOfExamples = (): Movement[] => {
  const rows: Omit<Movement, "id">[] = [];
  for (let m = 1; m <= 12; m++) {
    const vary = 1 + ((m % 5) - 2) * 0.09;
    const mes = MONTHS[m - 1] ?? "";
    const row = (
      day: number,
      type: Kind,
      name: string,
      category: string,
      subcategory: string,
      amount: number,
      person: string = SHARED,
    ) =>
      rows.push({
        person,
        name,
        category,
        subcategory,
        amount: round(amount),
        type,
        date: `2026-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      });
    row(1, "gasto", "Alquiler", "Casa", "Hipoteca / Alquiler", 900);
    row(3, "gasto", "Compra del supermercado", "Alimentación", "Supermercado", 82 * vary);
    row(
      5,
      "ahorro",
      "Fondo de tranquilidad",
      "Emergencia",
      "Fondo corto plazo",
      m < 7 ? 200 : 350,
      ME,
    );
    row(8, "gasto", "Factura de electricidad", "Casa", "Servicios básicos", 62 * vary);
    if (m % 3 === 0)
      row(8, "ingreso", "Comisión del trimestre", "Pago por trabajo", "Comisión", 400, ME);
    row(10, "ahorro", "Aporte para vacaciones", "Meta específica", "Vacaciones", 100);
    row(12, "gasto", "Gasolina", "Transportación", "Gasolina", 38 * vary, ME);
    row(12, "gasto", "Internet de casa", "Telecomunicaciones", "Internet", 45);
    row(13, "ingreso", `Salario de ${mes}`, "Pago por trabajo", "Salario", 2800, ME);
    row(14, "gasto", "Café con amigos", "Alimentación", "Comidas fuera", 12.5 * vary, ME);
    row(15, "gasto", "Compra del supermercado", "Alimentación", "Supermercado", 86.4 * vary);
    row(20, "gasto", "Streaming", "Entretenimiento", "Streaming", 15);
    row(22, "gasto", "Seguro del auto", "Seguros", "Auto", 110, ME);
    row(9, "gasto", "Plan de teléfono", "Telecomunicaciones", "Teléfono", 40, ME);
    row(6, "gasto", "Salida al cine", "Entretenimiento", "Cine", 24 * vary, ME);
    // Gastos ocasionales, para que el año tenga tantas categorías como en la vida real.
    if (m === 4) row(11, "gasto", "Impuesto federal", "Impuestos", "Federales", 320, ME);
    if (m % 2 === 0)
      row(4, "gasto", "Pago de tarjeta", "Deuda", "Tarjetas de crédito", 120, ME);
    if (m % 3 === 1) row(7, "gasto", "Consulta médica", "Gastos Médicos", "Consultas", 60, ME);
    if (m % 2 === 1) row(2, "gasto", "Peluquería", "Cuidado Personal", "Peluquería", 25, ME);
    if (m === 5 || m === 12)
      row(9, "gasto", "Regalo de cumpleaños", "Regalos y donaciones", "Familia", 70);
    if (m === 8 || m === 9) row(5, "gasto", "Útiles escolares", "Dependientes", "Educación", 150);
  }
  return rows
    .filter((r) => r.date <= TODAY)
    .map((r, i) => ({ ...r, id: i + 1 }))
    .reverse();
};
export const initialMovements: Movement[] = yearOfExamples();
export const money = (n: number) => formatMoney(n);
/** Disponible del mes: ingresos menos gastos menos ahorro. */
export const available = (income: number, expenses: number, savings: number) =>
  income - expenses - savings;
export function validAmount(value: string) {
  return Number.isFinite(Number(value)) && Number(value) > 0;
}
type Demo = {
  currency: Currency;
  setCurrency: (code: CurrencyCode) => void;
  money: (amount: number) => string;
  wholeMoney: (amount: number) => string;
  goals: Goal[];
  addGoal: (input: GoalInput) => void;
  addContribution: (id: string, input: Omit<Contribution, "id">) => void;
  reminders: Reminder[];
  /** Crea un recordatorio o, con id, guarda los cambios de uno existente. */
  saveReminder: (input: ReminderInput, id?: string) => void;
  removeReminder: (id: string) => void;
  /** Marca una tarea como hecha; si se repite, pasa a su siguiente fecha. */
  completeReminder: (id: string) => void;
  reopenReminder: (id: string) => void;
  /** Registra el gasto del pago una sola vez y completa el recordatorio. */
  payReminder: (id: string) => void;
  movements: Movement[];
  add: (m: Omit<Movement, "id" | "date">) => void;
  update: (id: number, changes: MovementEdit) => void;
  remove: (id: number) => void;
  categories: Category[];
  toggleCategory: (id: string) => void;
  toggleSub: (catId: string, subId: string) => void;
  addCategory: (kind: Kind, name: string) => string;
  saveSub: (catId: string, subId: string | null, input: SubInput) => void;
  removeCategory: (id: string) => void;
  removeSub: (catId: string, subId: string) => void;
  budgets: Budgets;
  /** Pone o cambia el límite mensual de una categoría; con null lo quita. */
  setBudget: (category: string, limit: number | null) => void;
  /** Las personas que puede ver quien está mirando la app. */
  people: Person[];
  /** Toda la familia, para administrarla. */
  family: Person[];
  /** Quien está mirando la app; el titular, salvo en «Ver como». */
  me: string;
  setViewer: (id: string) => void;
  /** Un hijo no registra ni ve lo compartido. */
  canShare: boolean;
  sharing: Sharing;
  setSharing: (sharing: Sharing) => void;
  setAccess: (id: string, access: Access, contact?: string) => void;
  addPerson: (name: string, relation: Relation, age?: number) => void;
  rename: (id: string, name: string) => void;
  /** Quita a la persona; sus movimientos pasan a «compartido». */
  removePerson: (id: string) => void;
};
const DemoContext = createContext<Demo>({
  currency: currencyFor("USD"),
  setCurrency: () => {},
  money,
  wholeMoney: (amount) => formatMoney(amount, "USD", true),
  goals: initialGoals,
  addGoal: () => {},
  addContribution: () => {},
  reminders: initialReminders,
  saveReminder: () => {},
  removeReminder: () => {},
  completeReminder: () => {},
  reopenReminder: () => {},
  payReminder: () => {},
  movements: initialMovements,
  add: () => {},
  update: () => {},
  remove: () => {},
  categories: initialCategories,
  toggleCategory: () => {},
  toggleSub: () => {},
  addCategory: () => "",
  saveSub: () => {},
  removeCategory: () => {},
  removeSub: () => {},
  budgets: initialBudgets,
  setBudget: () => {},
  people: initialPeople,
  family: initialPeople,
  me: ME,
  setViewer: () => {},
  canShare: true,
  sharing: "todo",
  setSharing: () => {},
  setAccess: () => {},
  addPerson: () => {},
  rename: () => {},
  removePerson: () => {},
});
export function DemoProvider({ children }: { children: ReactNode }) {
  const [allGoals, setGoals] = useState(initialGoals);
  const [allMovements, setMovements] = useState(initialMovements);
  const [allReminders, setReminders] = useState(initialReminders);
  const [categories, setCategories] = useState(initialCategories);
  const [budgets, setBudgets] = useState(initialBudgets);
  const [family, setPeople] = useState(initialPeople);
  const [sharing, setSharing] = useState<Sharing>("todo");
  const [viewer, setViewer] = useState(ME);
  // «Ver como» solo vale para quien tiene acceso; si lo pierde, se vuelve a la vista del titular.
  const me = family.some((p) => p.id === viewer && p.access === "activo") ? viewer : ME;
  const [currencyByViewer, setCurrencyByViewer] = useState<Record<string, CurrencyCode>>({});
  const currency = currencyFor(currencyByViewer[me] ?? "USD");
  const people = visiblePeople(family, me, sharing);
  const movements = visibleTo(allMovements, me, family, sharing);
  const reminders = visibleTo(allReminders, me, family, sharing);
  const mapReminder = (id: string, fn: (r: Reminder) => Reminder) => {
    if (reminders.some((r) => r.id === id))
      setReminders((prev) => prev.map((r) => (r.id === id ? fn(r) : r)));
  };
  return (
    <DemoContext.Provider
      value={{
        currency,
        setCurrency: (code) => setCurrencyByViewer((prev) => ({ ...prev, [me]: code })),
        money: (amount) => formatMoney(amount, currency.code),
        wholeMoney: (amount) => formatMoney(amount, currency.code, true),
        goals: visibleTo(allGoals, me, family, sharing),
        addGoal: (input) => {
          if (
            !people.some((p) => p.id === input.person) &&
            !(input.person === SHARED && family.find((p) => p.id === me)?.relation !== "hijo")
          )
            return;
          const goal = makeGoal(input, crypto.randomUUID());
          if (goal) setGoals((prev) => [...prev, goal]);
        },
        addContribution: (id, input) => {
          const allowed = visibleTo(allGoals, me, family, sharing).some((g) => g.id === id);
          if (!allowed) return;
          const contribution = { ...input, id: crypto.randomUUID() };
          setGoals((prev) => prev.map((g) => (g.id === id ? contribute(g, contribution) : g)));
        },
        reminders,
        saveReminder: (input, id) => {
          const allowed =
            people.some((p) => p.id === input.person) ||
            (input.person === SHARED && family.find((p) => p.id === me)?.relation !== "hijo");
          if (!allowed) return;
          if (id === undefined) {
            const created = makeReminder(input, crypto.randomUUID());
            if (created) setReminders((prev) => [...prev, created]);
            return;
          }
          const checked = makeReminder(input, id);
          if (checked) mapReminder(id, (r) => ({ ...checked, done: r.done, last: r.last }));
        },
        removeReminder: (id) => {
          if (reminders.some((r) => r.id === id))
            setReminders((prev) => prev.filter((r) => r.id !== id));
        },
        completeReminder: (id) => mapReminder(id, (r) => complete(r, TODAY)),
        reopenReminder: (id) => mapReminder(id, reopen),
        payReminder: (id) => {
          const reminder = reminders.find((r) => r.id === id);
          const movement = reminder && paymentMovement(reminder);
          if (!movement) return;
          setMovements((prev) => [{ ...movement, id: Date.now(), date: TODAY }, ...prev]);
          mapReminder(id, (r) => complete(r, TODAY));
        },
        movements,
        add: (m) => setMovements((prev) => [{ ...m, id: Date.now(), date: TODAY }, ...prev]),
        update: (id, changes) =>
          setMovements((prev) => prev.map((m) => (m.id === id ? { ...m, ...changes } : m))),
        remove: (id) => setMovements((prev) => prev.filter((m) => m.id !== id)),
        categories,
        toggleCategory: (id) =>
          setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))),
        toggleSub: (catId, subId) =>
          setCategories((prev) =>
            mapSubs(prev, catId, (subs) =>
              subs.map((s) => (s.id === subId ? { ...s, active: !s.active } : s)),
            ),
          ),
        addCategory: (kind, name) => {
          const id = `propia/${Date.now()}`;
          setCategories((prev) => [
            ...prev,
            { id, kind, name, active: true, custom: true, subs: [] },
          ]);
          return id;
        },
        saveSub: (catId, subId, input) => {
          const id = `propia/${Date.now()}`;
          setCategories((prev) =>
            mapSubs(prev, catId, (subs) =>
              subId
                ? subs.map((s) => (s.id === subId ? { ...s, ...input } : s))
                : [...subs, { id, active: true, custom: true, ...input }],
            ),
          );
        },
        removeCategory: (id) => setCategories((prev) => prev.filter((c) => c.id !== id)),
        removeSub: (catId, subId) =>
          setCategories((prev) =>
            mapSubs(prev, catId, (subs) => subs.filter((s) => s.id !== subId)),
          ),
        budgets,
        setBudget: (category, limit) =>
          setBudgets((prev) => {
            const { [category]: _old, ...rest } = prev;
            return limit === null ? rest : { ...rest, [category]: limit };
          }),
        people,
        family,
        me,
        setViewer,
        canShare: family.find((p) => p.id === me)?.relation !== "hijo",
        sharing,
        setSharing,
        setAccess: (id, access, contact) =>
          setPeople((prev) =>
            prev.map((p) =>
              p.id === id && p.id !== ME
                ? { ...p, access, ...(contact === undefined ? {} : { contact }) }
                : p,
            ),
          ),
        addPerson: (name, relation, age) =>
          setPeople((prev) => [
            ...prev,
            {
              id: `persona/${Date.now()}`,
              name,
              relation,
              access: "perfil",
              ...(age === undefined ? {} : { age }),
            },
          ]),
        rename: (id, name) => setPeople((prev) => renamePerson(prev, id, name)),
        removePerson: (id) => {
          if (id === ME) return;
          setPeople((prev) => prev.filter((p) => p.id !== id));
          setMovements((prev) => prev.map((m) => (m.person === id ? { ...m, person: SHARED } : m)));
        },
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}
export const useDemo = () => useContext(DemoContext);
export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} · Cada Menudo Personal` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} · Cada Menudo Personal` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});

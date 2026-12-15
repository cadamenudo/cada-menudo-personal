import { createContext, useContext, useState, type ReactNode } from "react";
import { initialCategories, mapSubs, type Category, type Kind, type SubInput } from "./categories";
export type Movement = {
  id: number;
  name: string;
  category: string;
  subcategory: string;
  amount: number;
  type: Kind;
  date: string;
};
export const initialMovements: Movement[] = [
  {
    id: 1,
    name: "Compra del supermercado",
    category: "Alimentación",
    subcategory: "Supermercado",
    amount: 86.4,
    type: "gasto",
    date: "15 dic",
  },
  {
    id: 2,
    name: "Café con amigos",
    category: "Alimentación",
    subcategory: "Comidas fuera",
    amount: 12.5,
    type: "gasto",
    date: "14 dic",
  },
  {
    id: 3,
    name: "Salario de diciembre",
    category: "Pago por trabajo",
    subcategory: "Salario",
    amount: 2800,
    type: "ingreso",
    date: "13 dic",
  },
  {
    id: 4,
    name: "Internet de casa",
    category: "Telecomunicaciones",
    subcategory: "Internet",
    amount: 45,
    type: "gasto",
    date: "12 dic",
  },
  {
    id: 5,
    name: "Gasolina",
    category: "Transportación",
    subcategory: "Gasolina",
    amount: 38,
    type: "gasto",
    date: "12 dic",
  },
  {
    id: 6,
    name: "Aporte para vacaciones",
    category: "Meta específica",
    subcategory: "Vacaciones",
    amount: 100,
    type: "ahorro",
    date: "10 dic",
  },
];
export const money = (n: number) =>
  new Intl.NumberFormat("es-US", { style: "currency", currency: "USD" }).format(n);
/** Disponible del mes: ingresos menos gastos menos ahorro. */
export const available = (income: number, expenses: number, savings: number) =>
  income - expenses - savings;
export function validAmount(value: string) {
  return Number.isFinite(Number(value)) && Number(value) > 0;
}
type Demo = {
  movements: Movement[];
  add: (m: Omit<Movement, "id" | "date">) => void;
  categories: Category[];
  toggleCategory: (id: string) => void;
  toggleSub: (catId: string, subId: string) => void;
  addCategory: (kind: Kind, name: string) => string;
  saveSub: (catId: string, subId: string | null, input: SubInput) => void;
  removeCategory: (id: string) => void;
  removeSub: (catId: string, subId: string) => void;
};
const DemoContext = createContext<Demo>({
  movements: initialMovements,
  add: () => {},
  categories: initialCategories,
  toggleCategory: () => {},
  toggleSub: () => {},
  addCategory: () => "",
  saveSub: () => {},
  removeCategory: () => {},
  removeSub: () => {},
});
export function DemoProvider({ children }: { children: ReactNode }) {
  const [movements, setMovements] = useState(initialMovements);
  const [categories, setCategories] = useState(initialCategories);
  return (
    <DemoContext.Provider
      value={{
        movements,
        add: (m) => setMovements((prev) => [{ ...m, id: Date.now(), date: "Hoy" }, ...prev]),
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

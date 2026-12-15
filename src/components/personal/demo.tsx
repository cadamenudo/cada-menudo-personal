import { createContext, useContext, useState, type ReactNode } from "react";
export type Movement = {
  id: number;
  name: string;
  category: string;
  amount: number;
  type: "gasto" | "ingreso";
  date: string;
};
export const initialMovements: Movement[] = [
  {
    id: 1,
    name: "Compra del supermercado",
    category: "Alimentación",
    amount: 86.4,
    type: "gasto",
    date: "15 dic",
  },
  { id: 2, name: "Café con amigos", category: "Ocio", amount: 12.5, type: "gasto", date: "14 dic" },
  {
    id: 3,
    name: "Salario de diciembre",
    category: "Trabajo",
    amount: 2800,
    type: "ingreso",
    date: "13 dic",
  },
  {
    id: 4,
    name: "Internet de casa",
    category: "Servicios",
    amount: 45,
    type: "gasto",
    date: "12 dic",
  },
  { id: 5, name: "Gasolina", category: "Transporte", amount: 38, type: "gasto", date: "12 dic" },
];
export const money = (n: number) =>
  new Intl.NumberFormat("es-US", { style: "currency", currency: "USD" }).format(n);
export function validAmount(value: string) {
  return Number.isFinite(Number(value)) && Number(value) > 0;
}
const DemoContext = createContext<{
  movements: Movement[];
  add: (m: Omit<Movement, "id" | "date">) => void;
}>({ movements: initialMovements, add: () => {} });
export function DemoProvider({ children }: { children: ReactNode }) {
  const [movements, setMovements] = useState(initialMovements);
  return (
    <DemoContext.Provider
      value={{
        movements,
        add: (m) => setMovements((prev) => [{ ...m, id: Date.now(), date: "Hoy" }, ...prev]),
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

export type Kind = "ingreso" | "gasto" | "ahorro";
export type Recurrence = "" | "diario" | "semanal" | "quincenal" | "mensual" | "anual";
export type Sub = {
  id: string;
  name: string;
  active: boolean;
  custom: boolean;
  recurrence: Recurrence;
  amount: number | null;
  description: string;
};
export type SubInput = Pick<Sub, "name" | "recurrence" | "amount" | "description">;
export type Category = {
  id: string;
  kind: Kind;
  name: string;
  active: boolean;
  custom: boolean;
  subs: Sub[];
};
export const kinds: Kind[] = ["ingreso", "gasto", "ahorro"];
export const kindLabel: Record<Kind, string> = {
  ingreso: "Ingresos",
  gasto: "Gastos",
  ahorro: "Ahorro",
};
export const kindSingular: Record<Kind, string> = {
  ingreso: "Ingreso",
  gasto: "Gasto",
  ahorro: "Ahorro",
};
export const recurrenceLabel: Record<Recurrence, string> = {
  "": "Ninguna",
  diario: "Diario",
  semanal: "Semanal",
  quincenal: "Quincenal",
  mensual: "Mensual",
  anual: "Anual",
};
export const recurrences = Object.keys(recurrenceLabel) as Recurrence[];

// Lista tomada de categorias.html del repositorio cadamenudo/UI-UX.
const source: Record<Kind, Record<string, string[]>> = {
  ingreso: {
    "Pago por trabajo": [
      "Bono",
      "Comisión",
      "Negocio propio",
      "Pago por hora",
      "Propina",
      "Salario",
    ],
    "Ganancia de capital": [
      "Acciones",
      "Auto",
      "Bonos o renta fija",
      "Casa/Apartamento/Tierra",
      "ETF, fondo mutuo, etc.",
    ],
    "Ingreso pasivo": [
      "Anualidad",
      "Dividendos e Intereses",
      "Pensión",
      "Renta inmueble",
      "Seguro Social",
    ],
  },
  gasto: {
    Alimentación: ["Supermercado", "Comidas fuera", "Pedido a domicilio"],
    Casa: ["Hipoteca / Alquiler", "Servicios básicos", "Mantenimiento"],
    Impuestos: ["Seguro social", "Propiedad", "Venta", "Estatales", "Federales", "Municipales"],
    Transportación: ["Gasolina", "Mantenimiento", "Transporte público / Uber"],
    Seguros: ["Salud", "Auto", "Vida"],
    "Regalos y donaciones": ["Familia", "Amigos", "Instituciones"],
    "Gastos Médicos": ["Consultas", "Medicamentos", "Procedimientos"],
    "Cuidado Personal": ["Peluquería", "Cosméticos", "Spa / Barbería"],
    Dependientes: ["Cuidado de niños", "Cuidado de mayores", "Educación"],
    Deuda: ["Tarjetas de crédito", "Préstamos estudiantiles", "Otros préstamos"],
    Entretenimiento: ["Cine", "Conciertos", "Streaming"],
    Telecomunicaciones: ["Teléfono", "Internet", "TV"],
  },
  ahorro: {
    Emergencia: ["Fondo corto plazo", "Fondo largo plazo", "Reserva médica"],
    "Meta específica": ["Vacaciones", "Auto", "Casa", "Boda", "Educación de hijos"],
    Inversión: ["Cuenta brokerage", "Fondo indexado", "Cripto", "Crowdfunding"],
    Retiro: ["IRA / Roth IRA", "401(k)", "Pensión privada"],
    "Ahorro personal": ["Ahorro mensual", "Ahorro en efectivo", "Cuenta de ahorro tradicional"],
    "Ahorro para hijos": ["Educación", "Regalos futuros", "Fondo universitario"],
    Otros: ["Donaciones planificadas", "Proyectos personales", "Fondo de libertad financiera"],
  },
};
// Subcategorías de ingresos que vienen apagadas en la pantalla original.
const offByDefault = new Set([
  "Negocio propio",
  "Propina",
  "Acciones",
  "Auto",
  "Casa/Apartamento/Tierra",
  "Dividendos e Intereses",
  "Renta inmueble",
  "Seguro Social",
]);
// Ejemplos de pagos programados para la propuesta.
const sampleSchedule: Record<string, { recurrence: Recurrence; amount: number }> = {
  "gasto/Telecomunicaciones/Internet": { recurrence: "mensual", amount: 45 },
  "ingreso/Pago por trabajo/Salario": { recurrence: "mensual", amount: 2800 },
};
export const initialCategories: Category[] = kinds.flatMap((kind) =>
  Object.entries(source[kind]).map(([name, subs]) => ({
    id: `${kind}/${name}`,
    kind,
    name,
    active: true,
    custom: false,
    subs: subs.map((sub) => {
      const id = `${kind}/${name}/${sub}`;
      const plan = sampleSchedule[id];
      return {
        id,
        name: sub,
        active: !(kind === "ingreso" && offByDefault.has(sub)),
        custom: false,
        recurrence: plan?.recurrence ?? "",
        amount: plan?.amount ?? null,
        description: "",
      };
    }),
  })),
);

/** Lo que se puede elegir al registrar: solo categorías y subcategorías encendidas. */
export function availableCategories(categories: Category[], kind: Kind) {
  return categories
    .filter((c) => c.kind === kind && c.active)
    .map((c) => ({ ...c, subs: c.subs.filter((s) => s.active) }))
    .filter((c) => c.subs.length > 0);
}
/** Subcategorías con un pago recurrente programado. */
export function scheduled(categories: Category[]) {
  return categories.flatMap((category) =>
    category.subs.filter((sub) => sub.recurrence !== "").map((sub) => ({ category, sub })),
  );
}
export function mapSubs(categories: Category[], catId: string, fn: (subs: Sub[]) => Sub[]) {
  return categories.map((c) => (c.id === catId ? { ...c, subs: fn(c.subs) } : c));
}

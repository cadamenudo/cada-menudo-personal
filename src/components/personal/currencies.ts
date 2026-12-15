/** Lista y símbolos facilitados por el equipo. Cambia la presentación, no los importes. */
export const currencies = [
  { code: "USD", name: "Dólar estadounidense", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "MXN", name: "Peso mexicano", symbol: "$" },
  { code: "COP", name: "Peso colombiano", symbol: "$" },
  { code: "PEN", name: "Sol peruano", symbol: "S/" },
  { code: "ARS", name: "Peso argentino", symbol: "$" },
  { code: "CLP", name: "Peso chileno", symbol: "$" },
  { code: "UYU", name: "Peso uruguayo", symbol: "$" },
  { code: "BOB", name: "Boliviano", symbol: "Bs" },
  { code: "DOP", name: "Peso dominicano", symbol: "RD$" },
  { code: "GTQ", name: "Quetzal guatemalteco", symbol: "Q" },
  { code: "HNL", name: "Lempira hondureña", symbol: "L" },
  { code: "NIO", name: "Córdoba nicaragüense", symbol: "C$" },
  { code: "CRC", name: "Colón costarricense", symbol: "₡" },
  { code: "VES", name: "Bolívar venezolano", symbol: "Bs" },
  { code: "BRL", name: "Real brasileño", symbol: "R$" },
  { code: "CAD", name: "Dólar canadiense", symbol: "C$" },
] as const;
export type Currency = (typeof currencies)[number];
export type CurrencyCode = Currency["code"];
export const currencyFor = (code: string): Currency =>
  currencies.find((c) => c.code === code) ?? currencies[0];
/** Usa los símbolos exactos del catálogo, incluidos RD$, S/ y Bs. */
export function formatMoney(amount: number, code: CurrencyCode = "USD", whole = false) {
  const number = new Intl.NumberFormat("es-US", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(Math.abs(amount));
  return `${amount < 0 ? "−" : ""}${currencyFor(code).symbol}${number}`;
}
export const currencySearch = (query: string) => {
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const needle = normalize(query.trim());
  return currencies.filter((c) => normalize(`${c.code} ${c.name} ${c.symbol}`).includes(needle));
};

import { availableCategories, type Category, type Kind } from "./categories";

export type Dictation = {
  type: Kind;
  amount: number | null;
  name: string;
  /** Subcategoría encendida cuyo nombre aparece en la frase, si hay alguna. */
  subId: string | null;
};
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Entiende una frase como «Gasté 25 dólares en gasolina» para rellenar el registro. */
export function parseDictation(text: string, categories: Category[]): Dictation {
  const phrase = plain(text);
  const type: Kind = /\b(ahorre|guarde|aparte|ahorro)\b/.test(phrase)
    ? "ahorro"
    : /\b(gane|cobre|recibi|pagaron|ingreso|salario)\b/.test(phrase)
      ? "ingreso"
      : "gasto";
  const number = /\d+(?:[.,]\d{1,2})?/.exec(text);
  const amount = number ? Number(number[0].replace(",", ".")) : null;
  const rest = (number ? text.slice(number.index + number[0].length) : text)
    .replace(/^[\s$]*(d[oó]lares?|pesos?|usd)?\s*/i, "")
    .replace(/^(en|de|por|para)\s+/i, "")
    .replace(/[.!\s]+$/, "")
    .trim();
  const name = rest || text.trim();
  const sub = availableCategories(categories, type)
    .flatMap((c) => c.subs)
    .find((s) => phrase.includes(plain(s.name)));
  return {
    type,
    amount: amount && amount > 0 ? amount : null,
    name: name.charAt(0).toUpperCase() + name.slice(1),
    subId: sub?.id ?? null,
  };
}

const MAX_RECEIPT = 10 * 1024 * 1024;
/** Un recibo es una imagen o un PDF de hasta 10 MB. Devuelve el motivo si no se acepta. */
export function receiptProblem(file: { type: string; size: number }) {
  if (!file.type.startsWith("image/") && file.type !== "application/pdf")
    return "El recibo debe ser una foto o un PDF.";
  if (file.size > MAX_RECEIPT) return "El recibo no puede pesar más de 10 MB.";
  return null;
}

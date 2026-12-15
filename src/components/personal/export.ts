import { currencyFor, type CurrencyCode } from "./currencies";
import { kindSingular } from "./categories";
import type { Movement } from "./demo";
import { formatDate } from "./periods";
import { personName, type Person } from "./people";

/** Crea el archivo de Excel con los movimientos indicados. Solo en el navegador. */
export async function movementsWorkbook(
  rows: Movement[],
  people: Person[],
  code: CurrencyCode = "USD",
) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const header = [
    "Fecha",
    "Tipo",
    "Categoría",
    "Subcategoría",
    "Descripción",
    "Persona",
    `Importe (${code})`,
  ].map((value) => ({ value, fontWeight: "bold" as const }));
  const data = rows.map((m) => [
    { value: formatDate(m.date) },
    { value: kindSingular[m.type] },
    { value: m.category },
    { value: m.subcategory },
    { value: m.name },
    { value: personName(people, m.person) },
    { value: m.amount, format: `"${currencyFor(code).symbol}"#,##0.00` },
  ]);
  return writeXlsxFile([header, ...data], {
    sheet: "Movimientos",
    columns: [
      { width: 12 },
      { width: 12 },
      { width: 24 },
      { width: 26 },
      { width: 34 },
      { width: 16 },
      { width: 16 },
    ],
  }).toBlob();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** En móvil ofrece guardar o compartir; en computadora descarga el archivo. */
export async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
    }
  }
  downloadBlob(blob, filename);
}

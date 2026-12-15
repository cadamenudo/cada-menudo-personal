import { createFileRoute } from "@tanstack/react-router";
import {
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  FileSpreadsheet,
  PiggyBank,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageHeading } from "@/components/personal/shell";
import { money, pageHead, useDemo } from "@/components/personal/demo";
import { kindLabel, kinds } from "@/components/personal/categories";
import { PeriodPicker } from "@/components/personal/period";
import { formatDay, inRange, resolvePeriod } from "@/components/personal/periods";
import { deliverFile, movementsWorkbook } from "@/components/personal/export";
export const Route = createFileRoute("/movimientos")({
  validateSearch: (s: Record<string, unknown>): { q?: string; tipo?: string } => ({
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
    ...(typeof s["tipo"] === "string" ? { tipo: s["tipo"] } : {}),
  }),
  head: () =>
    pageHead("Movimientos", "Consulta tus ingresos, gastos y ahorro, y descárgalos en Excel."),
  component: Movements,
});
const fileName = "cada-menudo-movimientos.xlsx";
function Movements() {
  const { movements } = useDemo();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const period = resolvePeriod(search);
  const rows = useMemo(
    () =>
      movements.filter(
        (m) =>
          inRange(m.date, period) &&
          (!search.tipo || m.type === search.tipo) &&
          `${m.name} ${m.category} ${m.subcategory}`
            .toLowerCase()
            .includes((search.q ?? "").toLowerCase()),
      ),
    [movements, search.tipo, search.q, period.from, period.to],
  );
  // El archivo se prepara antes del clic para que la descarga también funcione en móvil.
  const [file, setFile] = useState<Blob | null>(null);
  useEffect(() => {
    let current = true;
    setFile(null);
    if (rows.length > 0)
      movementsWorkbook(rows).then(
        (blob) => current && setFile(blob),
        () => {},
      );
    return () => {
      current = false;
    };
  }, [rows]);
  return (
    <>
      <PageHeading
        eyebrow="CADA MOVIMIENTO CUENTA"
        title="Lo que entra, lo que sale y lo que guardas."
        description="Tu día a día, sin perder el hilo."
      />
      <div className="period-row">
        <span className="section-label">Movimientos del periodo</span>
        <PeriodPicker
          period={period}
          onChange={(next) => void navigate({ search: { ...search, ...next } })}
        />
      </div>
      <section className="panel">
        <div className="list-toolbar">
          <div className="filter-tabs">
            {[
              { label: "Todos", value: "" },
              ...kinds.map((k) => ({ label: kindLabel[k], value: k })),
            ].map((t) => (
              <button
                key={t.label}
                className={(search.tipo ?? "") === t.value ? "selected" : ""}
                onClick={() => navigate({ search: { ...search, tipo: t.value } })}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="toolbar-actions">
            <label className="search-field">
              <Search size={18} />
              <input
                aria-label="Buscar movimientos"
                placeholder="Buscar un movimiento…"
                value={search.q ?? ""}
                onChange={(e) => navigate({ search: { ...search, q: e.target.value } })}
              />
            </label>
            <button
              className="button outline"
              disabled={!file}
              onClick={() => file && void deliverFile(file, fileName)}
            >
              <FileSpreadsheet size={17} /> Descargar Excel
            </button>
          </div>
        </div>
        <div className="table-labels">
          <span>MOVIMIENTO</span>
          <span>IMPORTE</span>
        </div>
        {rows.map((m) => (
          <div className="movement-row" key={m.id}>
            <span
              className={`movement-icon ${m.type === "ingreso" ? "green" : m.type === "ahorro" ? "gold" : ""}`}
            >
              {m.type === "ingreso" ? (
                <ArrowDownLeft size={20} />
              ) : m.type === "ahorro" ? (
                <PiggyBank size={20} />
              ) : (
                <ArrowUpRight size={20} />
              )}
            </span>
            <div className="movement-name">
              <strong>{m.name}</strong>
              <span>
                {m.category} · {m.subcategory} · {formatDay(m.date)}
              </span>
            </div>
            <strong className={`movement-amount ${m.type === "ingreso" ? "positive" : ""}`}>
              {m.type === "ingreso" ? "+" : m.type === "gasto" ? "−" : ""}
              {money(m.amount)}
            </strong>
          </div>
        ))}
        {rows.length === 0 && (
          <div className="empty-state">
            <Wallet size={30} />
            <h3>No hay movimientos que mostrar</h3>
            <p>Prueba con otro periodo, otro nombre o cambia el filtro.</p>
          </div>
        )}
        <div className="list-total">
          {rows.length} movimientos de ejemplo · {period.label} · El Excel incluye los que ves aquí
        </div>
      </section>
    </>
  );
}

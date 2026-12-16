import { createFileRoute } from "@tanstack/react-router";
import {
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  FileSpreadsheet,
  PiggyBank,
  Wallet,
  ChevronDown,
  Pencil,
  CalendarClock,
  Trash2,
  Paperclip,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { PageHeading } from "@/components/personal/shell";
import {
  pageHead,
  useDemo,
  validAmount,
  type Movement,
  type MovementEdit,
} from "@/components/personal/demo";
import {
  kindLabel,
  kindSingular,
  kinds,
  recurrenceLabel,
  recurrences,
  type Recurrence,
} from "@/components/personal/categories";
import { groupByCategory } from "@/components/personal/movements";
import { PeriodPicker } from "@/components/personal/period";
import { TODAY, formatDate, inRange, resolvePeriod } from "@/components/personal/periods";
import { deliverFile, movementsWorkbook } from "@/components/personal/export";
import { PersonFilter } from "@/components/personal/person";
import {
  forPerson,
  personFilter,
  personName,
  SHARED,
  type Person,
} from "@/components/personal/people";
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
type Action = "editar" | "programar" | "borrar";
function MovementItem({
  m,
  people,
  me,
  canShare,
  action,
  onAction,
  onSave,
  onRemove,
}: {
  m: Movement;
  people: Person[];
  me: string;
  canShare: boolean;
  action: Action | null;
  onAction: (action: Action | null) => void;
  onSave: (changes: MovementEdit) => void;
  onRemove: () => void;
}) {
  const { money } = useDemo();
  const [name, setName] = useState(m.name);
  const [amount, setAmount] = useState(String(m.amount));
  const [date, setDate] = useState(m.date);
  const [person, setPerson] = useState(m.person);
  const [recurrence, setRecurrence] = useState<Recurrence>(m.recurrence ?? "");
  const toggle = (next: Action) => {
    setName(m.name);
    setAmount(String(m.amount));
    setDate(m.date);
    setPerson(m.person);
    setRecurrence(m.recurrence ?? "");
    onAction(action === next ? null : next);
  };
  const canSave = name.trim() !== "" && validAmount(amount) && date !== "" && date <= TODAY;
  const submit = (e: FormEvent, changes: MovementEdit) => {
    e.preventDefault();
    onSave(changes);
    onAction(null);
  };
  return (
    <li className="group-item">
      <div className="group-item-row">
        <div className="movement-name">
          <strong>{m.name}</strong>
          <span>
            {m.subcategory} · {formatDate(m.date)}
            {m.person !== me ? (
              <span className="person-pill">{personName(people, m.person)}</span>
            ) : null}
            {m.recurrence ? (
              <span className="recurrence-pill">{recurrenceLabel[m.recurrence]}</span>
            ) : null}
            {m.receipt ? (
              <a className="receipt-link" href={m.receipt.url} target="_blank" rel="noreferrer">
                <Paperclip size={12} /> Recibo
              </a>
            ) : null}
          </span>
        </div>
        <strong className={`movement-amount ${m.type === "ingreso" ? "positive" : ""}`}>
          {m.type === "ingreso" ? "+" : m.type === "gasto" ? "−" : ""}
          {money(m.amount)}
        </strong>
        <div className="row-actions">
          <button
            className={action === "editar" ? "row-action selected" : "row-action"}
            aria-label={`Editar ${m.name}`}
            title="Editar"
            onClick={() => toggle("editar")}
          >
            <Pencil size={16} />
          </button>
          <button
            className={action === "programar" ? "row-action selected" : "row-action"}
            aria-label={`Programar ${m.name}`}
            title="Programar frecuencia"
            onClick={() => toggle("programar")}
          >
            <CalendarClock size={16} />
          </button>
          <button
            className={action === "borrar" ? "row-action danger selected" : "row-action danger"}
            aria-label={`Borrar ${m.name}`}
            title="Borrar"
            onClick={() => toggle("borrar")}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      {action === "editar" && (
        <form
          className="row-form"
          onSubmit={(e) => submit(e, { name: name.trim(), amount: Number(amount), date, person })}
        >
          <label className="form-label">
            Descripción
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="form-label">
            Importe
            <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <label className="form-label">
            Fecha
            <input type="date" max={TODAY} value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="form-label">
            ¿A quién corresponde?
            <select value={person} onChange={(e) => setPerson(e.target.value)}>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
              {canShare && <option value={SHARED}>Compartido</option>}
            </select>
          </label>
          <div className="row-form-actions">
            <button type="submit" className="button primary" disabled={!canSave}>
              Guardar cambios
            </button>
            <button type="button" className="button outline" onClick={() => onAction(null)}>
              Cancelar
            </button>
          </div>
        </form>
      )}
      {action === "programar" && (
        <form className="row-form" onSubmit={(e) => submit(e, { recurrence })}>
          <label className="form-label">
            ¿Cada cuánto se repite?
            <select
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as Recurrence)}
            >
              {recurrences.map((r) => (
                <option key={r} value={r}>
                  {r === "" ? "No se repite" : recurrenceLabel[r]}
                </option>
              ))}
            </select>
          </label>
          <p className="row-form-note">
            Se repetiría por {money(m.amount)} en «{m.subcategory}». En esta propuesta solo queda
            marcado.
          </p>
          <div className="row-form-actions">
            <button type="submit" className="button primary">
              Guardar frecuencia
            </button>
            <button type="button" className="button outline" onClick={() => onAction(null)}>
              Cancelar
            </button>
          </div>
        </form>
      )}
      {action === "borrar" && (
        <div className="row-form" role="alert">
          <p className="row-form-note">
            ¿Borrar «{m.name}» de {money(m.amount)}? No se puede deshacer.
          </p>
          <div className="row-form-actions">
            <button className="button danger" onClick={onRemove}>
              Sí, borrar
            </button>
            <button className="button outline" onClick={() => onAction(null)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
function Movements() {
  const { movements, update, remove, people, me, canShare, money, currency } = useDemo();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const period = resolvePeriod(search);
  const who = personFilter(search.persona, people);
  const rows = useMemo(
    () =>
      forPerson(movements, who).filter(
        (m) =>
          inRange(m.date, period) &&
          (!search.tipo || m.type === search.tipo) &&
          `${m.name} ${m.category} ${m.subcategory}`
            .toLowerCase()
            .includes((search.q ?? "").toLowerCase()),
      ),
    [movements, who, search.tipo, search.q, period.from, period.to],
  );
  const groups = useMemo(() => groupByCategory(rows), [rows]);
  const [open, setOpen] = useState<string[]>([]);
  const [active, setActive] = useState<{ id: number; action: Action } | null>(null);
  // Al buscar se abren todos los grupos para que el resultado quede a la vista.
  const searching = (search.q ?? "").trim() !== "";
  const allOpen = groups.length > 0 && groups.every((g) => open.includes(g.key));
  // El archivo se prepara antes del clic para que la descarga también funcione en móvil.
  const [file, setFile] = useState<Blob | null>(null);
  useEffect(() => {
    let current = true;
    setFile(null);
    if (rows.length > 0)
      movementsWorkbook(rows, people, currency.code).then(
        (blob) => current && setFile(blob),
        () => {},
      );
    return () => {
      current = false;
    };
  }, [rows, people, currency.code]);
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
      <PersonFilter
        people={people}
        value={who}
        shared={canShare}
        onChange={(persona) => void navigate({ search: { ...search, persona } })}
      />
      <section className="panel">
        <div className="list-toolbar">
          <div className="filter-tabs kind-filters">
            {[
              { label: "Todos", value: "" },
              ...kinds.map((k) => ({ label: kindLabel[k], value: k })),
            ].map((t) => (
              <button
                key={t.label}
                aria-pressed={(search.tipo ?? "") === t.value}
                className={`${t.value || "todos"}${(search.tipo ?? "") === t.value ? " selected" : ""}`}
                onClick={() => navigate({ search: { ...search, tipo: t.value } })}
              >
                {t.value && (
                  <span className={`type-icon ${t.value === "ingreso" ? "green" : t.value === "gasto" ? "peach" : "violet"}`} aria-hidden="true">
                    {t.value === "ingreso" ? <ArrowDownLeft size={18} /> : t.value === "gasto" ? <ArrowUpRight size={18} /> : <PiggyBank size={18} />}
                  </span>
                )}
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
        {groups.length > 0 && !searching && (
          <div className="group-tools">
            <span>Toca una categoría para ver sus movimientos.</span>
            <button
              className="text-link"
              onClick={() => setOpen(allOpen ? [] : groups.map((g) => g.key))}
            >
              {allOpen ? "Contraer todo" : "Expandir todo"}
            </button>
          </div>
        )}
        <div className="movement-groups">
          {groups.map((g) => {
            const expanded = searching || open.includes(g.key);
            return (
              <section className={`movement-group ${expanded ? "open" : ""}`} key={g.key}>
                <button
                  className="group-head"
                  aria-expanded={expanded}
                  disabled={searching}
                  onClick={() =>
                    setOpen((prev) =>
                      prev.includes(g.key) ? prev.filter((k) => k !== g.key) : [...prev, g.key],
                    )
                  }
                >
                  <span
                    className={`movement-icon ${g.kind === "ingreso" ? "green" : g.kind === "ahorro" ? "violet" : "peach"}`}
                  >
                    {g.kind === "ingreso" ? (
                      <ArrowDownLeft size={20} />
                    ) : g.kind === "ahorro" ? (
                      <PiggyBank size={20} />
                    ) : (
                      <ArrowUpRight size={20} />
                    )}
                  </span>
                  <span className="movement-name">
                    <strong>{g.category}</strong>
                    <span>
                      {kindSingular[g.kind]} · {g.rows.length}{" "}
                      {g.rows.length === 1 ? "movimiento" : "movimientos"}
                    </span>
                  </span>
                  <strong className="movement-amount">{money(g.total)}</strong>
                  <ChevronDown size={18} className="group-chevron" />
                </button>
                {expanded && (
                  <ul className="group-items">
                    {g.rows.map((m) => (
                      <MovementItem
                        key={m.id}
                        m={m}
                        people={people}
                        me={me}
                        canShare={canShare}
                        action={active?.id === m.id ? active.action : null}
                        onAction={(action) => setActive(action ? { id: m.id, action } : null)}
                        onSave={(changes) => update(m.id, changes)}
                        onRemove={() => {
                          remove(m.id);
                          setActive(null);
                        }}
                      />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
        {rows.length === 0 && (
          <div className="empty-state">
            <Wallet size={30} />
            <h3>No hay movimientos que mostrar</h3>
            <p>Prueba con otro periodo, otra persona, otro nombre o cambia el filtro.</p>
          </div>
        )}
        <div className="list-total">
          {rows.length} movimientos de ejemplo · {period.label} · El Excel incluye los que ves aquí
        </div>
      </section>
    </>
  );
}

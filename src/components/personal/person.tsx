import { EVERYONE, SHARED, type Person } from "./people";

/** Filtro por persona, igual en Inicio, Movimientos y Análisis. */
export function PersonFilter({
  people,
  value,
  shared = true,
  onChange,
}: {
  people: Person[];
  /** Persona elegida, o null para ver a todos. */
  value: string | null;
  /** Si quien mira puede ver lo compartido; un hijo no. */
  shared?: boolean;
  onChange: (persona: string) => void;
}) {
  const options = [
    { id: EVERYONE, name: "Todos" },
    ...people.map((p) => ({ id: p.id, name: p.name })),
    ...(shared ? [{ id: SHARED, name: "Compartido" }] : []),
  ];
  // Con solo el dueño, la vista activa ya indica de quién es el dinero.
  if (people.length <= 1) return null;
  const current = value ?? EVERYONE;
  return (
    <div className="person-filter" role="group" aria-label="Ver los movimientos de">
      <span>De quién:</span>
      <div className="chip-list">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === current}
            className={o.id === current ? "selected" : ""}
            onClick={() => onChange(o.id)}
          >
            {o.name}
          </button>
        ))}
      </div>
    </div>
  );
}

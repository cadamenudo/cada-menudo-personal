import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowUpRight, ChevronDown, Pencil, PiggyBank, Plus, Repeat, Trash2 } from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo, validAmount } from "@/components/personal/demo";
import {
  kindLabel,
  kinds,
  recurrenceLabel,
  recurrences,
  scheduled,
  type Kind,
  type Recurrence,
  type Sub,
  type SubInput,
} from "@/components/personal/categories";
export const Route = createFileRoute("/categorias")({
  validateSearch: (s: Record<string, unknown>): { tipo?: string } =>
    typeof s["tipo"] === "string" ? { tipo: s["tipo"] } : {},
  head: () =>
    pageHead(
      "Categorías",
      "Organiza tus ingresos, gastos y ahorro: enciende las categorías que usas, añade las tuyas y programa pagos recurrentes.",
    ),
  component: Categories,
});
const scheduledTitle: Record<Kind, string> = {
  ingreso: "Ingresos programados",
  gasto: "Pagos programados",
  ahorro: "Ahorros programados",
};
function Switch({
  checked,
  label,
  disabled = false,
  onChange,
}: {
  checked: boolean;
  label: string;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className="switch"
      onClick={onChange}
    >
      <span />
    </button>
  );
}
function SubForm({
  initial,
  onSave,
  onCancel,
  onDelete,
}: {
  initial: Sub | null;
  onSave: (input: SubInput) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const { currency } = useDemo();
  const [name, setName] = useState(initial?.name ?? "");
  const [recurrence, setRecurrence] = useState<Recurrence>(initial?.recurrence ?? "");
  const [amount, setAmount] = useState(initial?.amount ? String(initial.amount) : "");
  const [description, setDescription] = useState(initial?.description ?? "");
  return (
    <form
      className="sub-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onSave({
          name: name.trim(),
          recurrence,
          amount: recurrence && validAmount(amount) ? Number(amount) : null,
          description: description.trim(),
        });
      }}
    >
      <strong>{initial ? "Editar subcategoría" : "Nueva subcategoría"}</strong>
      <label className="form-label">
        Nombre
        <input
          required
          autoFocus
          maxLength={60}
          placeholder="Por ejemplo, comisión extra"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label className="form-label">
        ¿Se repite?
        <select
          value={recurrence}
          onChange={(e) => {
            const value = recurrences.find((r) => r === e.target.value) ?? "";
            setRecurrence(value);
            if (!value) setAmount("");
          }}
        >
          {recurrences.map((r) => (
            <option key={r} value={r}>
              {r ? recurrenceLabel[r] : "No, solo cuando ocurra"}
            </option>
          ))}
        </select>
      </label>
      {recurrence && (
        <label className="form-label">
          Monto de cada vez ({currency.code} · {currency.symbol})
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
      )}
      <label className="form-label">
        Descripción (opcional)
        <input
          maxLength={200}
          placeholder="Una nota breve"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>
      <div className="sub-form-actions">
        <button type="submit" className="button primary">
          Guardar
        </button>
        <button type="button" className="button outline" onClick={onCancel}>
          Cancelar
        </button>
        {onDelete && (
          <button type="button" className="text-link danger" onClick={onDelete}>
            <Trash2 size={14} /> Eliminar
          </button>
        )}
      </div>
    </form>
  );
}
function Categories() {
  const demo = useDemo();
  const { money } = demo;
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const kind = kinds.find((k) => k === search.tipo) ?? "ingreso";
  const [open, setOpen] = useState("");
  const [editing, setEditing] = useState<{ cat: string; sub: string | null } | null>(null);
  const [newCategory, setNewCategory] = useState<string | null>(null);
  const list = demo.categories.filter((c) => c.kind === kind);
  const recurring = scheduled(list);
  return (
    <>
      <PageHeading
        eyebrow="A TU MANERA"
        title="Tus categorías, a tu medida."
        description="Enciende solo las que usas, añade las tuyas y programa lo que se repite."
        action={
          newCategory === null ? (
            <button className="button outline" onClick={() => setNewCategory("")}>
              <Plus size={17} /> Añadir categoría de {kindLabel[kind].toLowerCase()}
            </button>
          ) : undefined
        }
      />
      {newCategory !== null && (
        <form
          className="panel inline-form category-create-form"
          onSubmit={(e) => {
            e.preventDefault();
            const name = newCategory.trim();
            if (!name) return;
            const id = demo.addCategory(kind, name);
            setNewCategory(null);
            setOpen(id);
            setEditing({ cat: id, sub: null });
          }}
        >
          <input
            aria-label="Nombre de la categoría"
            autoFocus
            required
            maxLength={60}
            placeholder="Nombre de la categoría"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <button type="submit" className="button primary">
            Añadir
          </button>
          <button type="button" className="button outline" onClick={() => setNewCategory(null)}>
            Cancelar
          </button>
        </form>
      )}
      <div className="filter-tabs kind-tabs kind-filters">
        {kinds.map((k) => (
          <button
            key={k}
            aria-pressed={k === kind}
            className={`${k}${k === kind ? " selected" : ""}`}
            onClick={() => {
              setOpen("");
              setEditing(null);
              setNewCategory(null);
              void navigate({ search: { tipo: k } });
            }}
          >
            <span className={`type-icon ${k === "ingreso" ? "green" : k === "gasto" ? "peach" : "violet"}`} aria-hidden="true">
              {k === "ingreso" ? <ArrowDownLeft size={18} /> : k === "gasto" ? <ArrowUpRight size={18} /> : <PiggyBank size={18} />}
            </span>
            {kindLabel[k]}
          </button>
        ))}
      </div>
      {recurring.length > 0 && (
        <section className="scheduled-strip" aria-label={scheduledTitle[kind]}>
          <span className="spark-icon">
            <Repeat size={20} />
          </span>
          <div>
            <strong>{scheduledTitle[kind]}</strong>
            <ul>
              {recurring.map(({ category, sub }) => (
                <li key={sub.id}>
                  {sub.name} <span className="muted">({category.name})</span> ·{" "}
                  {recurrenceLabel[sub.recurrence]}
                  {sub.amount ? ` · ${money(sub.amount)}` : ""}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <div className="category-list">
        {list.map((c) => {
          const isOpen = open === c.id;
          const on = c.subs.filter((s) => s.active).length;
          return (
            <section className={`panel category-card ${c.active ? "" : "off"}`} key={c.id}>
              <div className="category-head">
                <button
                  className="category-toggle"
                  aria-expanded={isOpen}
                  onClick={() => {
                    setOpen(isOpen ? "" : c.id);
                    setEditing(null);
                  }}
                >
                  <ChevronDown size={17} className={isOpen ? "turned" : ""} />
                  <span>
                    <strong>{c.name}</strong>
                    <small>
                      {!c.active
                        ? "Apagada"
                        : c.subs.length === 0
                          ? "Añade una subcategoría para usarla"
                          : `${on} de ${c.subs.length} encendidas`}
                    </small>
                  </span>
                </button>
                {c.custom && (
                  <button
                    className="icon-button"
                    aria-label={`Eliminar categoría ${c.name}`}
                    onClick={() => demo.removeCategory(c.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <Switch
                  checked={c.active}
                  label={`Usar la categoría ${c.name}`}
                  onChange={() => demo.toggleCategory(c.id)}
                />
              </div>
              {isOpen && (
                <div className="sub-list">
                  {c.subs.map((s) =>
                    editing?.cat === c.id && editing.sub === s.id ? (
                      <SubForm
                        key={s.id}
                        initial={s}
                        onCancel={() => setEditing(null)}
                        onSave={(input) => {
                          demo.saveSub(c.id, s.id, input);
                          setEditing(null);
                        }}
                        {...(s.custom
                          ? {
                              onDelete: () => {
                                demo.removeSub(c.id, s.id);
                                setEditing(null);
                              },
                            }
                          : {})}
                      />
                    ) : (
                      <div className="sub-row" key={s.id}>
                        <button
                          className="sub-name"
                          aria-label={`Editar ${s.name}`}
                          onClick={() => setEditing({ cat: c.id, sub: s.id })}
                        >
                          <span>{s.name}</span>
                          {s.recurrence && (
                            <span className="recurrence-pill">
                              <Repeat size={11} /> {recurrenceLabel[s.recurrence]}
                              {s.amount ? ` · ${money(s.amount)}` : ""}
                            </span>
                          )}
                          <Pencil size={13} />
                        </button>
                        <Switch
                          checked={s.active}
                          disabled={!c.active}
                          label={`Usar ${s.name}`}
                          onChange={() => demo.toggleSub(c.id, s.id)}
                        />
                      </div>
                    ),
                  )}
                  {editing?.cat === c.id && editing.sub === null ? (
                    <SubForm
                      initial={null}
                      onCancel={() => setEditing(null)}
                      onSave={(input) => {
                        demo.saveSub(c.id, null, input);
                        setEditing(null);
                      }}
                    />
                  ) : (
                    <button
                      className="text-link add-sub"
                      onClick={() => setEditing({ cat: c.id, sub: null })}
                    >
                      <Plus size={15} /> Añadir subcategoría
                    </button>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

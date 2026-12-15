import { createFileRoute } from "@tanstack/react-router";
import {
  BellRing,
  Check,
  Circle,
  Plus,
  Repeat as RepeatIcon,
  RotateCcw,
  Wallet,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo } from "@/components/personal/demo";
import { availableCategories } from "@/components/personal/categories";
import { TODAY, formatDate, formatDay } from "@/components/personal/periods";
import { forPerson, personFilter, SHARED } from "@/components/personal/people";
import { PersonFilter } from "@/components/personal/person";
import {
  dueLabel,
  groupReminders,
  makeReminder,
  paymentsDue,
  repeatLabel,
  repeats,
  type Reminder,
  type Repeat,
} from "@/components/personal/reminders";

export const Route = createFileRoute("/recordatorios")({
  head: () =>
    pageHead(
      "Recordatorios",
      "Tus pagos y pendientes ordenados por fecha: vencidos, de hoy y próximos.",
    ),
  component: Reminders,
});

type Modal = { mode: "new" } | { mode: "edit" | "pay"; reminder: Reminder };
const SEPARATOR = "||";

function ReminderForm({
  reminder,
  person,
  close,
}: {
  reminder: Reminder | null;
  person: string;
  close: () => void;
}) {
  const { saveReminder, removeReminder, categories, currency } = useDemo();
  const [title, setTitle] = useState(reminder?.title ?? "");
  const [date, setDate] = useState(reminder?.date ?? TODAY);
  const [repeat, setRepeat] = useState<Repeat>(reminder?.repeat ?? "");
  const [amount, setAmount] = useState(reminder?.amount == null ? "" : String(reminder.amount));
  const current = reminder?.category
    ? `${reminder.category}${SEPARATOR}${reminder.subcategory}`
    : "";
  const [target, setTarget] = useState(current);
  const [note, setNote] = useState(reminder?.note ?? "");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const options = availableCategories(categories, "gasto").flatMap((c) =>
    c.subs.map((s) => ({
      value: `${c.name}${SEPARATOR}${s.name}`,
      label: `${c.name} › ${s.name}`,
    })),
  );
  // Si la categoría guardada se apagó después, se conserva como opción.
  if (current && !options.some((o) => o.value === current))
    options.unshift({ value: current, label: current.replace(SEPARATOR, " › ") });
  const hasAmount = amount.trim() !== "";
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!reminder && date < TODAY) return setError("Elige una fecha desde hoy.");
    if (hasAmount && !target) return setError("Elige en qué categoría se guardará el pago.");
    const [category = "", subcategory = ""] = hasAmount ? target.split(SEPARATOR) : [];
    const input = {
      title,
      note,
      date,
      repeat,
      amount: hasAmount ? Number(amount) : null,
      category,
      subcategory,
      person: reminder?.person ?? person,
    };
    if (!makeReminder(input, "validacion"))
      return setError(
        "Revisa el nombre, la fecha y el importe: mayor que cero y con hasta dos decimales.",
      );
    saveReminder(input, reminder?.id);
    close();
  }
  return (
    <form onSubmit={submit} className="goal-form">
      <label className="form-label">
        ¿Qué quieres recordar?
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={60}
          required
          placeholder="Por ejemplo, pagar la luz"
        />
      </label>
      <div className="reminder-form-pair">
        <label className="form-label">
          Fecha
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            {...(reminder ? {} : { min: TODAY })}
          />
        </label>
        <label className="form-label">
          ¿Se repite?
          <select value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)}>
            {repeats.map((r) => (
              <option key={r} value={r}>
                {repeatLabel[r]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="form-label">
        Importe, si es un pago ({currency.code} · {currency.symbol})
        <input
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Opcional"
        />
      </label>
      {hasAmount && (
        <label className="form-label">
          Guardar el pago en
          <select value={target} onChange={(e) => setTarget(e.target.value)} required>
            <option value="">Elige una categoría</option>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="form-label">
        Nota (opcional)
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={120}
          placeholder="Algo que quieras tener presente"
        />
      </label>
      <p className="goal-form-note">
        {hasAmount
          ? "Con importe es un pago: cuando lo pagues, «Registrar pago» lo anota en tus gastos."
          : "Sin importe es un pendiente: lo marcas como hecho y no cambia tus gastos."}{" "}
        Los cambios son de ejemplo y se reinician al recargar.
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="goal-modal-actions reminder-actions">
        {reminder &&
          (confirming ? (
            <button
              type="button"
              className="button outline danger"
              onClick={() => {
                removeReminder(reminder.id);
                close();
              }}
            >
              Sí, borrar
            </button>
          ) : (
            <button
              type="button"
              className="button outline danger"
              onClick={() => setConfirming(true)}
            >
              Borrar
            </button>
          ))}
        <button type="button" className="button outline" onClick={close}>
          Cancelar
        </button>
        <button className="button primary" type="submit">
          {reminder ? "Guardar cambios" : "Crear recordatorio"}
        </button>
      </div>
    </form>
  );
}

function Row({ reminder, open }: { reminder: Reminder; open: (modal: Modal) => void }) {
  const { completeReminder, money } = useDemo();
  const payment = reminder.amount !== null;
  const late = reminder.date < TODAY;
  return (
    <li className={`reminder-row ${late ? "late" : ""}`}>
      {payment ? (
        <span className="reminder-kind" aria-hidden="true">
          <Wallet size={17} />
        </span>
      ) : (
        <button
          className="reminder-check"
          aria-label={`Marcar como hecho: ${reminder.title}`}
          onClick={() => completeReminder(reminder.id)}
        >
          <Circle size={22} />
        </button>
      )}
      <button
        className="reminder-main"
        aria-label={`Editar ${reminder.title}`}
        onClick={() => open({ mode: "edit", reminder })}
      >
        <strong>{reminder.title}</strong>
        <small>
          <span className="reminder-when">
            {formatDay(reminder.date)} · {dueLabel(reminder.date, TODAY)}
          </span>
          {reminder.repeat && (
            <span className="reminder-repeat">
              <RepeatIcon size={11} /> {repeatLabel[reminder.repeat]}
            </span>
          )}
        </small>
        {reminder.note && <small>{reminder.note}</small>}
      </button>
      {reminder.amount !== null && (
        <strong className="reminder-amount">{money(reminder.amount)}</strong>
      )}
      {payment && (
        <button
          className="button outline reminder-pay"
          onClick={() => open({ mode: "pay", reminder })}
        >
          Registrar pago
        </button>
      )}
    </li>
  );
}

function Reminders() {
  const { reminders, people, me, canShare, money, payReminder, reopenReminder } = useDemo();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const who = personFilter(search.persona, people);
  const rows = forPerson(reminders, who);
  const person = who === SHARED && !canShare ? me : (who ?? me);
  const groups = groupReminders(rows, TODAY);
  const [modal, setModal] = useState<Modal | null>(null);
  const sections = [
    { title: "Vencidos", rows: groups.vencidos, tone: "late" },
    { title: "Hoy", rows: groups.hoy, tone: "today" },
    { title: "Próximos", rows: groups.proximos, tone: "" },
  ].filter((s) => s.rows.length > 0);
  const attention = groups.vencidos.length + groups.hoy.length;
  const next = groups.proximos[0];
  const paying = modal?.mode === "pay" ? modal.reminder : null;
  return (
    <>
      <PageHeading
        eyebrow="UNA COSA MENOS EN LA CABEZA"
        title="Tus recordatorios."
        description="Pagos y pendientes, ordenados por fecha."
        action={
          <button className="button primary" onClick={() => setModal({ mode: "new" })}>
            <Plus size={19} /> Nuevo recordatorio
          </button>
        }
      />
      <PersonFilter
        people={people}
        value={who}
        shared={canShare}
        onChange={(persona) => navigate({ to: ".", search: (prev) => ({ ...prev, persona }) })}
      />
      <div className="reminders-layout">
        <div className="reminders-list">
          {sections.map((s) => (
            <section className="panel reminder-group" key={s.title} aria-label={s.title}>
              <div className="panel-heading">
                <h2 className={s.tone}>{s.title}</h2>
                <span className="reminder-count">{s.rows.length}</span>
              </div>
              <ul>
                {s.rows.map((r) => (
                  <Row key={r.id} reminder={r} open={setModal} />
                ))}
              </ul>
            </section>
          ))}
          {sections.length === 0 && (
            <div className="panel">
              <h2>Estás al día.</h2>
              <p className="reminder-note">
                No tienes pendientes. Añade un recordatorio cuando lo necesites.
              </p>
            </div>
          )}
          {groups.completados.length > 0 && (
            <details className="panel reminder-done">
              <summary>Completados ({groups.completados.length})</summary>
              <ul>
                {groups.completados.map((r) => (
                  <li key={r.id}>
                    <Check size={17} />
                    <div>
                      <strong>{r.title}</strong>
                      <small>
                        Hecho el {formatDate(r.done)}
                        {r.amount !== null && ` · ${money(r.amount)}`}
                      </small>
                    </div>
                    <button
                      className="text-link"
                      aria-label={`Volver a dejar pendiente: ${r.title}`}
                      onClick={() => reopenReminder(r.id)}
                    >
                      <RotateCcw size={14} /> Deshacer
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
        <aside className="panel reminder-summary" aria-label="Resumen">
          <div className="panel-heading">
            <h2>Resumen</h2>
            <BellRing size={19} />
          </div>
          <dl>
            <div>
              <dt>Por atender</dt>
              <dd className={attention > 0 ? "late" : ""}>{attention}</dd>
            </div>
            <div>
              <dt>Pagos en los próximos 30 días</dt>
              <dd>{money(paymentsDue(rows, TODAY))}</dd>
            </div>
            <div>
              <dt>Lo siguiente</dt>
              <dd className="reminder-next">
                {next ? `${next.title} · ${formatDay(next.date)}` : "Nada pendiente"}
              </dd>
            </div>
          </dl>
          <p className="reminder-note">
            Los pagos no se anotan solos: toca «Registrar pago» cuando lo hayas hecho. Recordatorios
            de ejemplo; se reinician al recargar.
          </p>
        </aside>
      </div>
      <Dialog.Root
        open={modal !== null}
        onOpenChange={(open) => {
          if (!open) setModal(null);
        }}
      >
        {modal && (
          <Dialog.Portal>
            <Dialog.Overlay className="goal-modal-overlay" />
            <Dialog.Content className="goal-modal">
              <Dialog.Title className="goal-modal-title">
                {paying
                  ? "Registrar pago"
                  : modal.mode === "edit"
                    ? "Editar recordatorio"
                    : "Nuevo recordatorio"}
              </Dialog.Title>
              <Dialog.Description className="goal-modal-description">
                {paying
                  ? `Se añadirá un gasto de ${money(paying.amount ?? 0)} en ${paying.category} › ${paying.subcategory}, con fecha de hoy.`
                  : "Un nombre y una fecha bastan; lo demás es opcional."}
              </Dialog.Description>
              <Dialog.Close className="icon-button goal-modal-close" aria-label="Cerrar ventana">
                <X size={20} />
              </Dialog.Close>
              {paying ? (
                <>
                  <p className="goal-form-note">
                    {paying.repeat
                      ? `El recordatorio pasará a su siguiente fecha (${repeatLabel[paying.repeat].toLowerCase()}).`
                      : "El recordatorio quedará en Completados."}{" "}
                    El gasto aparecerá en Movimientos; es de ejemplo y se reinicia al recargar.
                  </p>
                  <div className="goal-modal-actions">
                    <button className="button outline" onClick={() => setModal(null)}>
                      Cancelar
                    </button>
                    <button
                      className="button primary"
                      onClick={() => {
                        payReminder(paying.id);
                        setModal(null);
                      }}
                    >
                      Sí, registrar pago
                    </button>
                  </div>
                </>
              ) : (
                <ReminderForm
                  reminder={modal.mode === "edit" ? modal.reminder : null}
                  person={person}
                  close={() => setModal(null)}
                />
              )}
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </Dialog.Root>
    </>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Flag, ShieldCheck, Sun, BookOpen, Plus, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo } from "@/components/personal/demo";
import {
  goalProgress,
  makeGoal,
  positiveMoney,
  validGoalDate,
  type Goal,
} from "@/components/personal/goals";
import { TODAY, formatDate } from "@/components/personal/periods";
import { forPerson, personFilter, personName, SHARED } from "@/components/personal/people";
import { PersonFilter } from "@/components/personal/person";

export const Route = createFileRoute("/metas")({
  head: () => pageHead("Metas", "Haz espacio para lo que importa y visualiza tus metas de ahorro."),
  component: Goals,
});

function GoalForm({
  goal,
  person,
  close,
}: {
  goal: Goal | null;
  person: string;
  close: () => void;
}) {
  const { addGoal, addContribution, money, currency } = useDemo();
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(goal ? TODAY : "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const progress = goal ? goalProgress(goal) : null;
  function submit(event: FormEvent) {
    event.preventDefault();
    const value = Number(amount);
    if (!positiveMoney(value))
      return setError("Escribe un importe mayor que cero, con hasta dos decimales.");
    if (goal) {
      if (!validGoalDate(date) || date > TODAY)
        return setError("Elige una fecha válida, hasta hoy en la propuesta.");
      addContribution(goal.id, { amount: value, date, note });
    } else {
      if (date && date < TODAY)
        return setError("Elige una fecha objetivo desde hoy en la propuesta.");
      const input = { title, total: value, date, person };
      if (!makeGoal(input, "validacion"))
        return setError("Escribe el nombre de tu meta y una fecha válida, si la necesitas.");
      addGoal(input);
    }
    close();
  }
  return (
    <form onSubmit={submit} className="goal-form">
      {goal && progress && (
        <div className="goal-contribution-summary">
          <strong>{goal.title}</strong>
          <span>
            {money(progress.saved)} de {money(goal.total)}
          </span>
          <small>
            {progress.remaining > 0 ? `Te faltan ${money(progress.remaining)}` : "¡Meta alcanzada!"}
          </small>
        </div>
      )}
      {!goal && (
        <label className="form-label">
          Nombre de la meta
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={60}
            required
            placeholder="Por ejemplo, mi próximo viaje"
          />
        </label>
      )}
      <label className="form-label">
        {goal ? "Importe del aporte" : "Cuánto quieres ahorrar"} ({currency.code} ·{" "}
        {currency.symbol})
        <input
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
        />
      </label>
      <label className="form-label">
        {goal ? "Fecha del aporte" : "Fecha objetivo (opcional)"}
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          {...(goal ? { required: true, max: TODAY } : { min: TODAY })}
        />
      </label>
      {goal && (
        <label className="form-label">
          Nota (opcional)
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={120}
            placeholder="Por ejemplo, ahorro de esta semana"
          />
        </label>
      )}
      <p className="goal-form-note">
        {goal
          ? "Este aporte actualiza la meta; no crea otro movimiento de ahorro."
          : "Tu meta empieza en cero. Después podrás añadir tus aportes."}{" "}
        Los cambios son de ejemplo y se reinician al recargar.
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="goal-modal-actions">
        <button type="button" className="button outline" onClick={close}>
          Cancelar
        </button>
        <button className="button primary" type="submit">
          {goal ? "Guardar aporte" : "Crear meta"}
        </button>
      </div>
    </form>
  );
}

function Goals() {
  const { goals, people, me, canShare, money } = useDemo();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const who = personFilter(search.persona, people);
  const rows = forPerson(goals, who);
  const person = who === SHARED && !canShare ? me : (who ?? me);
  const [modal, setModal] = useState<{ goal: Goal | null } | null>(null);
  return (
    <>
      <PageHeading
        eyebrow="TU FUTURO EMPIEZA EN PEQUEÑO"
        title="Haz espacio para tus sueños."
        description="No importa cuánto, importa empezar."
        action={
          <button className="button primary" onClick={() => setModal({ goal: null })}>
            <Plus size={19} /> Nueva meta
          </button>
        }
      />
      <PersonFilter
        people={people}
        value={who}
        shared={canShare}
        onChange={(persona) => navigate({ to: ".", search: (prev) => ({ ...prev, persona }) })}
      />
      <div className="goals-grid">
        {rows.map((g) => {
          const progress = goalProgress(g);
          const Icon =
            g.id === "vacaciones"
              ? Sun
              : g.id === "tranquilidad"
                ? ShieldCheck
                : g.id === "aprender"
                  ? BookOpen
                  : Flag;
          return (
            <section className="panel goal-detail" key={g.id} aria-label={g.title}>
              <span className={`large-goal-icon ${g.tone}`}>
                <Icon size={30} />
              </span>
              <h2>{g.title}</h2>
              <p>{g.description}</p>
              {g.person !== me && <p>{personName(people, g.person)}</p>}
              <div className="goal-title">
                <strong>
                  {money(progress.saved)} <span className="muted">de {money(g.total)}</span>
                </strong>
                <span>{progress.percent}%</span>
              </div>
              <div className="progress-track">
                <span style={{ width: `${progress.percent}%` }} />
              </div>
              <small>
                {progress.remaining > 0
                  ? `Te faltan ${money(progress.remaining)}`
                  : "¡Meta alcanzada!"}
                {g.date && ` · Para el ${formatDate(g.date)}`}
              </small>
              <button className="button outline full" onClick={() => setModal({ goal: g })}>
                <Plus size={16} /> Añadir un aporte
              </button>
              {g.contributions.length > 0 && (
                <details className="goal-history">
                  <summary>Ver aportes ({g.contributions.length})</summary>
                  <ul>
                    {g.contributions.map((c) => (
                      <li key={c.id}>
                        <div>
                          <strong>{money(c.amount)}</strong>
                          <small>{formatDate(c.date)}</small>
                        </div>
                        {c.note && <p>{c.note}</p>}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          );
        })}
      </div>
      {rows.length === 0 && (
        <div className="panel">
          <h2>Tu próxima meta empieza aquí.</h2>
          <p>Añade una meta y avanza con pequeños aportes.</p>
        </div>
      )}
      <div className="insight-strip">
        <Flag size={24} />
        <div>
          <strong>Cada aporte es un paso hacia adelante.</strong>
          <p>Las metas y sus importes son ejemplos para explorar la nueva experiencia.</p>
        </div>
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
                {modal.goal ? "Añadir un aporte" : "Nueva meta"}
              </Dialog.Title>
              <Dialog.Description className="goal-modal-description">
                {modal.goal
                  ? "Suma un pequeño paso a tu ahorro."
                  : `¿Qué quieres lograr, ${personName(people, person)}?`}
              </Dialog.Description>
              <Dialog.Close className="icon-button goal-modal-close" aria-label="Cerrar ventana">
                <X size={20} />
              </Dialog.Close>
              <GoalForm goal={modal.goal} person={person} close={() => setModal(null)} />
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </Dialog.Root>
    </>
  );
}

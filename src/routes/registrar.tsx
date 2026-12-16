import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState, type ChangeEvent } from "react";
import {
  Check,
  ArrowDownLeft,
  ArrowUpRight,
  Info,
  PiggyBank,
  Mic,
  Camera,
  Images,
  Paperclip,
  X,
} from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo, validAmount } from "@/components/personal/demo";
import { budgetRows } from "@/components/personal/budgets";
import { availableCategories, type Kind } from "@/components/personal/categories";
import { parseDictation, receiptProblem } from "@/components/personal/dictation";
import { frequentSubs } from "@/components/personal/movements";
import { personFilter, personFromText, personName, SHARED } from "@/components/personal/people";
type Listener = {
  lang: string;
  onresult: ((e: unknown) => void) | null;
  onend: (() => void) | null;
  start: () => void;
};
const speech = () => {
  const w = window as unknown as Record<string, (new () => Listener) | undefined>;
  return w["SpeechRecognition"] ?? w["webkitSpeechRecognition"];
};
export const Route = createFileRoute("/registrar")({
  head: () =>
    pageHead(
      "Registrar",
      "Prueba el registro simple de un movimiento en la propuesta de Cada Menudo.",
    ),
  component: Register,
});
function Register() {
  const { add, categories, movements, budgets, people, me, canShare, money, currency } = useDemo();
  // Por defecto, la persona que se está viendo en el menú; si no hay ninguna, quien registra.
  const viewing = personFilter(Route.useSearch().persona, people);
  const [person, setPerson] = useState<string | null>(null);
  const owner = personFilter(person ?? undefined, people) ?? viewing ?? me;
  const [type, setType] = useState<Kind>("gasto");
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [chosen, setChosen] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [cat, setCat] = useState("");
  const groups = availableCategories(categories, type);
  const options = groups.flatMap((c) =>
    c.subs.map((s) => ({ id: s.id, category: c.name, subcategory: s.name })),
  );
  // Primero la categoría (las más usadas delante) y después sus subcategorías.
  const byUse = frequentSubs(movements, options, type, options.length);
  const ranked = [...new Set(byUse.map((o) => o.category))].flatMap(
    (n) => groups.find((c) => c.name === n) ?? [],
  );
  const group = ranked.find((c) => c.id === cat) ?? ranked[0];
  const inGroup = byUse.filter((o) => o.category === group?.name);
  const choice = inGroup.find((o) => o.id === chosen) ?? inGroup[0];
  const top = ranked.slice(0, 5);
  const catChips =
    showAll || !group || top.includes(group) ? (showAll ? ranked : top) : [...top, group];
  // Si la categoría tiene límite, se avisa de cuánto queda contando este gasto.
  const budget =
    type === "gasto"
      ? budgetRows(movements, budgets).find((b) => b.category === group?.name)
      : null;
  const leftAfter = budget
    ? Math.round((budget.left - (validAmount(amount) ? Number(amount) : 0)) * 100) / 100
    : 0;
  const [done, setDone] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [phrase, setPhrase] = useState("");
  const [listening, setListening] = useState(false);
  const [receipt, setReceipt] = useState<{ name: string; url: string } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const pickReceipt = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const issue = receiptProblem(file);
    setProblem(issue);
    if (issue) return;
    setReceipt({ name: file.name, url: URL.createObjectURL(file) });
    setHint(
      "Recibo adjuntado. En la app, Cada Menudo lo leería y rellenaría estos datos por ti; en esta propuesta complétalos tú.",
    );
  };
  const listen = () => {
    const Recognition = speech();
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.lang = "es-US";
    recognition.onresult = (e) => {
      const heard = (e as { results: { 0: { transcript: string } }[] }).results[0]?.[0].transcript;
      if (heard) setPhrase(heard);
    };
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  };
  const useDictation = () => {
    const result = parseDictation(phrase, categories);
    setType(result.type);
    setAmount(result.amount ? String(result.amount) : "");
    setName(result.name);
    setChosen(result.subId ?? "");
    setPerson(personFromText(phrase, people));
    setCat(categories.find((c) => c.subs.some((sub) => sub.id === result.subId))?.id ?? "");
    setHint("Rellenamos los datos con lo que dijiste. Revísalos antes de guardar.");
    setDictating(false);
  };
  const restart = () => {
    setDone(false);
    setPerson(null);
    setAmount("");
    setName("");
    setPhrase("");
    setReceipt(null);
    setProblem(null);
    setHint(null);
    setDictating(false);
    setShowAll(false);
  };
  return (
    <>
      <PageHeading
        eyebrow="UN PEQUEÑO PASO PARA TI"
        title="Registra y sigue con tu día."
        description="Solo lo necesario. Sin complicaciones."
      />
      <section className="panel register-panel">
        {done ? (
          <div className="success-state">
            <span className="success-icon">
              <Check size={32} />
            </span>
            <h2>¡Movimiento añadido a la propuesta!</h2>
            <p>
              Ya puedes verlo en tu inicio y en movimientos.
              <br />
              Es una prueba: no se guarda al recargar.
            </p>
            <Link to="/movimientos" className="button primary">
              Ver movimientos
            </Link>
            <button className="text-link" onClick={restart}>
              Registrar otro
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (validAmount(amount) && choice) {
                add({
                  name: name.trim() || choice.subcategory,
                  amount: Number(amount),
                  category: choice.category,
                  subcategory: choice.subcategory,
                  type,
                  person: owner,
                  ...(receipt ? { receipt } : {}),
                });
                setDone(true);
              }
            }}
          >
            <div className="register-col">
              <div className="quick-fill">
                <span>Que Cada Menudo lo rellene:</span>
                <div>
                  <button
                    type="button"
                    aria-pressed={dictating}
                    className={dictating ? "selected" : ""}
                    onClick={() => setDictating(!dictating)}
                  >
                    <Mic size={17} /> Dictar
                  </button>
                  <button
                    type="button"
                    className="phone-only"
                    onClick={() => camera.current?.click()}
                  >
                    <Camera size={17} /> Foto
                  </button>
                  <button type="button" onClick={() => gallery.current?.click()}>
                    <Images size={17} /> Galería
                  </button>
                </div>
              </div>
              <input
                ref={camera}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                aria-label="Tomar foto del recibo"
                onChange={pickReceipt}
              />
              <input
                ref={gallery}
                type="file"
                accept="image/*,application/pdf"
                hidden
                aria-label="Elegir recibo de la galería"
                onChange={pickReceipt}
              />
              {dictating && (
                <div className="dictate-box">
                  <label className="form-label">
                    Di o escribe tu movimiento
                    <textarea
                      rows={2}
                      maxLength={200}
                      placeholder="Por ejemplo: Gasté 25 dólares en gasolina"
                      value={phrase}
                      onChange={(e) => setPhrase(e.target.value)}
                    />
                  </label>
                  <div className="dictate-actions">
                    {speech() && (
                      <button type="button" className="button outline" onClick={listen}>
                        <Mic size={17} /> {listening ? "Escuchando…" : "Hablar"}
                      </button>
                    )}
                    <button
                      type="button"
                      className="button primary"
                      disabled={!phrase.trim()}
                      onClick={useDictation}
                    >
                      Rellenar datos
                    </button>
                  </div>
                </div>
              )}
              {problem && <p className="form-warning">{problem}</p>}
              {hint && (
                <p className="form-note">
                  <Info size={17} /> {hint}
                </p>
              )}
              <label className="form-label amount-label">
                ¿Cuánto?
                <div className="amount-input big">
                  <span>{currency.symbol}</span>
                  <input
                    aria-label="Importe"
                    type="number"
                    inputMode="decimal"
                    min="0.01"
                    step="0.01"
                    required
                    autoFocus
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                  <span>{currency.code}</span>
                </div>
              </label>
              <div className="type-options">
                {(
                  [
                    { value: "ingreso", label: "Ingreso", icon: ArrowDownLeft, tone: "green" },
                    { value: "gasto", label: "Gasto", icon: ArrowUpRight, tone: "peach" },
                    { value: "ahorro", label: "Ahorro", icon: PiggyBank, tone: "violet" },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={type === o.value}
                    className={`${o.value}${type === o.value ? " selected" : ""}`}
                    onClick={() => {
                      setType(o.value);
                      setChosen("");
                      setCat("");
                      setShowAll(false);
                    }}
                  >
                    <span className={`type-icon ${o.tone}`}>
                      <o.icon size={18} />
                    </span>
                    <span>{o.label}</span>
                  </button>
                ))}
              </div>
              {/* Un hijo solo registra lo suyo, así que no elige persona. */}
              <div className="person-field" hidden={!canShare}>
                <span className="receipt-title">¿A quién corresponde?</span>
                <div className="chip-list person-chips" role="group" aria-label="Persona">
                  {[...people, { id: SHARED, name: "Compartido" }].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={p.id === owner}
                      className={p.id === owner ? "selected" : ""}
                      onClick={() => setPerson(p.id)}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="register-col">
              <div className="category-field">
                <span className="receipt-title">Categoría</span>
                {choice && group ? (
                  <>
                    <div
                      className={showAll ? "chip-list cat-chips all" : "chip-list cat-chips"}
                      role="group"
                      aria-label="Categorías"
                    >
                      {catChips.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={c.id === group.id}
                          className={c.id === group.id ? "selected" : ""}
                          onClick={() => {
                            setCat(c.id);
                            setChosen("");
                            setShowAll(false);
                          }}
                        >
                          {c.name}
                        </button>
                      ))}
                      {ranked.length > top.length && (
                        <button
                          type="button"
                          className="more"
                          aria-expanded={showAll}
                          onClick={() => setShowAll(!showAll)}
                        >
                          {showAll ? "Ver menos" : "Ver todas"}
                        </button>
                      )}
                    </div>
                    <span className="receipt-title sub-title">Subcategoría de {group.name}</span>
                    <div className="chip-list sub-chips" role="group" aria-label="Subcategorías">
                      {group.subs.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          aria-pressed={sub.id === choice.id}
                          className={sub.id === choice.id ? "selected" : ""}
                          onClick={() => setChosen(sub.id)}
                        >
                          {sub.name}
                        </button>
                      ))}
                    </div>
                    <small>
                      Se guardará en «{choice.category} › {choice.subcategory}»
                      {owner === me ? "" : ` · ${personName(people, owner)}`}.{" "}
                      <Link to="/categorias" search={{ tipo: type }} className="text-link">
                        Administrar mis categorías
                      </Link>
                    </small>
                    {budget && (
                      <p className={leftAfter < 0 ? "budget-note pasado" : "budget-note"}>
                        {leftAfter < 0
                          ? `Con este gasto te pasas ${money(-leftAfter)} de tu límite de ${budget.category} este mes.`
                          : validAmount(amount)
                            ? `Con este gasto te quedarán ${money(leftAfter)} en ${budget.category} este mes.`
                            : `Te quedan ${money(leftAfter)} en ${budget.category} este mes.`}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <span className="form-warning">
                      No tienes categorías encendidas de este tipo.
                    </span>
                    <Link to="/categorias" search={{ tipo: type }} className="text-link">
                      Administrar mis categorías
                    </Link>
                  </>
                )}
              </div>
              <label className="form-label">
                Nota (opcional)
                <input
                  maxLength={100}
                  placeholder={
                    choice
                      ? `Si la dejas vacía, se llamará «${choice.subcategory}»`
                      : "Añade una nota"
                  }
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              {receipt && (
                <div className="receipt-field">
                  <span className="receipt-title">Recibo</span>
                  <div className="receipt-chip">
                    <Paperclip size={16} />
                    <a href={receipt.url} target="_blank" rel="noreferrer">
                      {receipt.name}
                    </a>
                    <button
                      type="button"
                      aria-label="Quitar recibo"
                      onClick={() => setReceipt(null)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>
              )}
              <div className="save-bar">
                <button type="submit" className="button primary full" disabled={!choice}>
                  Añadir movimiento de ejemplo
                </button>
              </div>
              <p className="form-note">
                <Info size={17} /> Se añadirá como un movimiento de hoy, solo en esta propuesta.
              </p>
            </div>
          </form>
        )}
      </section>
    </>
  );
}

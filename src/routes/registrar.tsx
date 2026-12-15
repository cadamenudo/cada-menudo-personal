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
  ChevronDown,
} from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead, useDemo, validAmount } from "@/components/personal/demo";
import { availableCategories, type Kind } from "@/components/personal/categories";
import { parseDictation, receiptProblem } from "@/components/personal/dictation";
import { frequentSubs } from "@/components/personal/movements";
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
  const { add, categories, movements } = useDemo();
  const [type, setType] = useState<Kind>("gasto");
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [chosen, setChosen] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [openCat, setOpenCat] = useState<string | null>(null);
  const groups = availableCategories(categories, type);
  const options = groups.flatMap((c) =>
    c.subs.map((s) => ({ id: s.id, category: c.name, subcategory: s.name })),
  );
  // Las más usadas van como botones; si se eligió otra desde «Ver todas», se suma a la fila.
  const frequent = frequentSubs(movements, options, type);
  const choice = options.find((o) => o.id === chosen) ?? frequent[0];
  const chips = choice && !frequent.includes(choice) ? [...frequent, choice] : frequent;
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
    setHint("Rellenamos los datos con lo que dijiste. Revísalos antes de guardar.");
    setDictating(false);
  };
  const restart = () => {
    setDone(false);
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
                  <button type="button" onClick={() => camera.current?.click()}>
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
                  <span>$</span>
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
                  <span>USD</span>
                </div>
              </label>
              <div className="type-options">
                {(
                  [
                    { value: "ingreso", label: "Ingreso", icon: ArrowDownLeft },
                    { value: "gasto", label: "Gasto", icon: ArrowUpRight },
                    { value: "ahorro", label: "Ahorro", icon: PiggyBank },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={type === o.value}
                    className={type === o.value ? "selected" : ""}
                    onClick={() => {
                      setType(o.value);
                      setChosen("");
                      setShowAll(false);
                    }}
                  >
                    <o.icon size={20} /> {o.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="register-col">
              <div className="category-field">
                <span className="receipt-title">Categoría</span>
                {choice ? (
                  <>
                    <div className="chip-list" role="group" aria-label="Categorías más usadas">
                      {chips.map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          aria-pressed={o.id === choice.id}
                          className={o.id === choice.id ? "selected" : ""}
                          title={o.category}
                          onClick={() => setChosen(o.id)}
                        >
                          {o.subcategory}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="more"
                        aria-expanded={showAll}
                        onClick={() => {
                          setShowAll(!showAll);
                          setOpenCat(groups.find((c) => c.name === choice.category)?.id ?? null);
                        }}
                      >
                        {showAll ? "Ocultar lista" : "Ver todas"}
                      </button>
                    </div>
                    {showAll && (
                      <ul className="category-tree" aria-label="Todas las categorías">
                        {groups.map((c) => {
                          const open = openCat === c.id;
                          return (
                            <li key={c.id}>
                              <button
                                type="button"
                                className="tree-head"
                                aria-expanded={open}
                                onClick={() => setOpenCat(open ? null : c.id)}
                              >
                                <ChevronDown size={18} />
                                <strong>{c.name}</strong>
                                <span>
                                  {c.subs.length === 1
                                    ? "1 subcategoría"
                                    : `${c.subs.length} subcategorías`}
                                </span>
                              </button>
                              {open && (
                                <div className="chip-list" role="group" aria-label={c.name}>
                                  {c.subs.map((sub) => (
                                    <button
                                      key={sub.id}
                                      type="button"
                                      aria-pressed={sub.id === choice.id}
                                      className={sub.id === choice.id ? "selected" : ""}
                                      onClick={() => {
                                        setChosen(sub.id);
                                        setShowAll(false);
                                      }}
                                    >
                                      {sub.name}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    <small>
                      Se guardará en «{choice.category} › {choice.subcategory}».{" "}
                      <Link to="/categorias" search={{ tipo: type }} className="text-link">
                        Administrar mis categorías
                      </Link>
                    </small>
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
              <button type="submit" className="button primary full" disabled={!choice}>
                Añadir movimiento de ejemplo
              </button>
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

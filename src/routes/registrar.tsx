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
import { availableCategories, type Kind } from "@/components/personal/categories";
import { parseDictation, receiptProblem } from "@/components/personal/dictation";
type Step = "elegir" | "dictar" | "datos";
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
  const { add, categories } = useDemo();
  const [type, setType] = useState<Kind>("gasto");
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [chosen, setChosen] = useState("");
  const options = availableCategories(categories, type).flatMap((c) =>
    c.subs.map((s) => ({ id: s.id, category: c.name, subcategory: s.name })),
  );
  const choice = options.find((o) => o.id === chosen) ?? options[0];
  const [done, setDone] = useState(false);
  const [step, setStep] = useState<Step>("elegir");
  const [phrase, setPhrase] = useState("");
  const [listening, setListening] = useState(false);
  const [receipt, setReceipt] = useState<{ name: string; url: string } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const attach = useRef<HTMLInputElement>(null);
  const pickReceipt = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const issue = receiptProblem(file);
    setProblem(issue);
    if (issue) return;
    setReceipt({ name: file.name, url: URL.createObjectURL(file) });
    if (step === "elegir") {
      setHint(
        "Recibo adjuntado. En la app, Cada Menudo lo leería y rellenaría estos datos por ti; en esta propuesta complétalos tú.",
      );
      setStep("datos");
    }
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
    setStep("datos");
  };
  const restart = () => {
    setDone(false);
    setAmount("");
    setName("");
    setPhrase("");
    setReceipt(null);
    setProblem(null);
    setHint(null);
    setStep("elegir");
  };
  const fileInputs = (
    <>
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
      <input
        ref={attach}
        type="file"
        accept="image/*,application/pdf"
        hidden
        aria-label="Adjuntar recibo"
        onChange={pickReceipt}
      />
    </>
  );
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
        ) : step === "elegir" ? (
          <div className="register-choose">
            <p className="step-label">Paso 1 de 2 · Cómo quieres registrarlo</p>
            <div className="step-bar" aria-hidden="true">
              <span style={{ width: "50%" }} />
            </div>
            <h2>¿Quieres que Cada Menudo lo haga por ti?</h2>
            <button className="choose-option wide" onClick={() => setStep("dictar")}>
              <Mic size={22} />
              <span>
                <strong>Dictar</strong>
                <small>Habla y completaremos los datos.</small>
              </span>
            </button>
            <div className="choose-pair">
              <button className="choose-option" onClick={() => camera.current?.click()}>
                <Camera size={20} /> <strong>Cámara</strong>
              </button>
              <button className="choose-option" onClick={() => gallery.current?.click()}>
                <Images size={20} /> <strong>Galería</strong>
              </button>
            </div>
            <button
              className="button outline full"
              onClick={() => {
                setHint(null);
                setStep("datos");
              }}
            >
              No, prefiero hacerlo manual
            </button>
            {problem && <p className="form-warning">{problem}</p>}
            <p className="choose-note">
              Sube tu recibo o dicta tu movimiento y rellenamos los datos. Luego podrás revisar y
              editar antes de guardar.
            </p>
            {fileInputs}
          </div>
        ) : step === "dictar" ? (
          <form
            className="register-choose"
            onSubmit={(e) => {
              e.preventDefault();
              if (phrase.trim()) useDictation();
            }}
          >
            <p className="step-label">Paso 1 de 2 · Dictar</p>
            <div className="step-bar" aria-hidden="true">
              <span style={{ width: "50%" }} />
            </div>
            <h2>Cuéntanos qué pasó</h2>
            <label className="form-label">
              Di o escribe tu movimiento
              <textarea
                rows={3}
                maxLength={200}
                placeholder="Por ejemplo: Gasté 25 dólares en gasolina"
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
              />
            </label>
            {typeof window !== "undefined" && speech() ? (
              <button type="button" className="button outline full" onClick={listen}>
                <Mic size={18} /> {listening ? "Escuchando…" : "Hablar"}
              </button>
            ) : (
              <p className="choose-note">
                Este navegador no permite dictar por voz; escribe la frase y seguimos.
              </p>
            )}
            <button type="submit" className="button primary full" disabled={!phrase.trim()}>
              Continuar
            </button>
            <button type="button" className="cancel-link" onClick={() => setStep("elegir")}>
              Volver
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (validAmount(amount) && name.trim() && choice) {
                add({
                  name: name.trim(),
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
            <p className="step-label">Paso 2 de 2 · Revisa y guarda</p>
            <div className="step-bar" aria-hidden="true">
              <span style={{ width: "100%" }} />
            </div>
            <h2>Nuevo movimiento</h2>
            {hint && (
              <p className="form-note">
                <Info size={17} /> {hint}
              </p>
            )}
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
                  }}
                >
                  <o.icon size={20} /> {o.label}
                </button>
              ))}
            </div>
            <label className="form-label">
              ¿Cuánto?
              <div className="amount-input">
                <span>$</span>
                <input
                  aria-label="Importe"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <span>USD</span>
              </div>
            </label>
            <label className="form-label">
              ¿En qué?
              <input
                required
                maxLength={100}
                placeholder="Por ejemplo, compra del supermercado"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="form-label">
              Categoría
              {choice ? (
                <select value={choice.id} onChange={(e) => setChosen(e.target.value)}>
                  {availableCategories(categories, type).map((c) => (
                    <optgroup key={c.id} label={c.name}>
                      {c.subs.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              ) : (
                <span className="form-warning">No tienes categorías encendidas de este tipo.</span>
              )}
              <Link to="/categorias" search={{ tipo: type }} className="text-link">
                Administrar mis categorías
              </Link>
            </label>
            <div className="receipt-field">
              <span className="receipt-title">Recibo (opcional)</span>
              {receipt ? (
                <div className="receipt-chip">
                  <Paperclip size={16} />
                  <a href={receipt.url} target="_blank" rel="noreferrer">
                    {receipt.name}
                  </a>
                  <button type="button" aria-label="Quitar recibo" onClick={() => setReceipt(null)}>
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="button outline"
                  onClick={() => attach.current?.click()}
                >
                  <Paperclip size={17} /> Adjuntar recibo
                </button>
              )}
              {problem && <p className="form-warning">{problem}</p>}
              {fileInputs}
            </div>
            <p className="form-note">
              <Info size={17} /> Se añadirá como un movimiento de hoy, solo en esta propuesta.
            </p>
            <button type="submit" className="button primary full" disabled={!choice}>
              Añadir movimiento de ejemplo
            </button>
            <button type="button" className="cancel-link" onClick={() => setStep("elegir")}>
              Elegir otra forma de registrar
            </button>
          </form>
        )}
      </section>
    </>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Flag, ShieldCheck, Sun, BookOpen, Plus, X } from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead } from "@/components/personal/demo";
export const Route = createFileRoute("/metas")({
  head: () => pageHead("Metas", "Haz espacio para lo que importa y visualiza tus metas de ahorro."),
  component: Goals,
});
function Goals() {
  const [show, setShow] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="TU FUTURO EMPIEZA EN PEQUEÑO"
        title="Haz espacio para tus sueños."
        description="No importa cuánto, importa empezar."
        action={
          <button className="button primary" onClick={() => setShow(true)}>
            <Plus size={19} /> Nueva meta
          </button>
        }
      />
      {show && (
        <div className="demo-explanation" role="status">
          <Flag size={22} />
          <div>
            <strong>Así empezarías una nueva meta</strong>
            <p>
              Elegirías un nombre, el importe y una fecha. La creación y los aportes se conectarán
              en la versión funcional.
            </p>
          </div>
          <button
            className="icon-button"
            aria-label="Cerrar información"
            onClick={() => setShow(false)}
          >
            <X size={18} />
          </button>
        </div>
      )}
      <div className="goals-grid">
        {[
          {
            title: "Unas vacaciones merecidas",
            description: "Momentos para ti, sin preocupaciones.",
            value: 900,
            total: 1500,
            progress: 60,
            icon: Sun,
            tone: "violet",
          },
          {
            title: "Mi fondo de tranquilidad",
            description: "Un colchón para los imprevistos.",
            value: 600,
            total: 2000,
            progress: 30,
            icon: ShieldCheck,
            tone: "green",
          },
          {
            title: "Aprender algo nuevo",
            description: "Ese curso que llevas tiempo pensando.",
            value: 150,
            total: 500,
            progress: 30,
            icon: BookOpen,
            tone: "peach",
          },
        ].map((g) => (
          <section className="panel goal-detail" key={g.title}>
            <span className={`large-goal-icon ${g.tone}`}>
              <g.icon size={30} />
            </span>
            <h2>{g.title}</h2>
            <p>{g.description}</p>
            <div className="goal-title">
              <strong>
                ${g.value.toLocaleString("en-US")}{" "}
                <span className="muted">de ${g.total.toLocaleString("en-US")}</span>
              </strong>
              <span>{g.progress}%</span>
            </div>
            <div className="progress-track">
              <span style={{ width: `${g.progress}%` }} />
            </div>
            <small>Te faltan ${(g.total - g.value).toLocaleString("en-US")}</small>
            <button className="button outline full" onClick={() => setShow(true)}>
              <Plus size={16} /> Añadir un aporte
            </button>
          </section>
        ))}
      </div>
      <div className="insight-strip">
        <Flag size={24} />
        <div>
          <strong>Cada aporte es un paso hacia adelante.</strong>
          <p>Las metas y sus importes son ejemplos para explorar la nueva experiencia.</p>
        </div>
      </div>
    </>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ChartPie,
  Tags,
  CalendarDays,
  CreditCard,
  CircleHelp,
  User,
  ChevronRight,
  X,
  Info,
} from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead } from "@/components/personal/demo";
export const Route = createFileRoute("/mas")({
  head: () =>
    pageHead(
      "Más",
      "Encuentra categorías, presupuestos, recordatorios y otras opciones de tu espacio personal.",
    ),
  component: More,
});
function More() {
  const [selected, setSelected] = useState("");
  const options = [
    {
      name: "Presupuestos",
      description: "Decide cuánto quieres destinar a cada cosa.",
      icon: ChartPie,
      detail:
        "Ejemplo de diciembre: Alimentación $400 · Transporte $150 · Ocio $120. Aquí definirías límites por categoría y compararías lo gastado.",
    },
    {
      name: "Recordatorios",
      description: "Los próximos pagos, sin tenerlos en la cabeza.",
      icon: CalendarDays,
      detail:
        "Internet de casa · 20 de diciembre · $45.00. En la versión funcional podrás crear y ajustar tus recordatorios.",
    },
    {
      name: "Mis deudas",
      description: "Un paso a la vez, hacia más tranquilidad.",
      icon: CreditCard,
      detail:
        "Aquí verás tus deudas, próximos pagos y el progreso para reducirlas. No hay deudas reales conectadas en esta propuesta.",
    },
    {
      name: "Mi cuenta",
      description: "Tu perfil y tus preferencias, en un solo lugar.",
      icon: User,
      detail:
        "Esta propuesta usa un perfil de ejemplo y dólares estadounidenses. El acceso y las preferencias se conectarán después de validar las pantallas.",
    },
    {
      name: "Ayuda",
      description: "Estamos para acompañarte.",
      icon: CircleHelp,
      detail:
        "Explora Inicio, Movimientos y Metas. Prueba Registrar para añadir un movimiento temporal. Todos los datos se restablecen al recargar.",
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow="A TU MANERA"
        title="Todo lo demás, aquí."
        description="Más herramientas cuando las necesites. Sin llenar tu inicio."
      />
      <div className="more-grid">
        <Link to="/categorias" className="panel more-option">
          <span className="movement-icon">
            <Tags size={24} />
          </span>
          <div>
            <h2>Categorías</h2>
            <p>Enciende las que usas, añade las tuyas y programa pagos recurrentes.</p>
          </div>
          <ChevronRight size={20} />
        </Link>
        {options.map((o) => (
          <button className="panel more-option" key={o.name} onClick={() => setSelected(o.name)}>
            <span className="movement-icon">
              <o.icon size={24} />
            </span>
            <div>
              <h2>{o.name}</h2>
              <p>{o.description}</p>
            </div>
            <ChevronRight size={20} />
          </button>
        ))}
      </div>
      {selected && (
        <section className="panel option-detail" role="status">
          <button
            className="icon-button"
            aria-label="Cerrar detalle"
            onClick={() => setSelected("")}
          >
            <X size={19} />
          </button>
          <h2>{selected}</h2>
          <p>{options.find((o) => o.name === selected)?.detail}</p>
          <span className="detail-note">
            <Info size={15} /> Vista de ejemplo
          </span>
        </section>
      )}
    </>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ChartPie,
  ChartColumn,
  Users,
  Tags,
  CalendarDays,
  CircleHelp,
  User,
  CreditCard,
  ChevronRight,
} from "lucide-react";
import { PageHeading } from "@/components/personal/shell";
import { pageHead } from "@/components/personal/demo";
export const Route = createFileRoute("/mas")({
  head: () =>
    pageHead(
      "Más",
      "Encuentra categorías, presupuesto, recordatorios y otras opciones de tu espacio personal.",
    ),
  component: More,
});
function More() {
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
        <Link to="/familia" className="panel more-option">
          <span className="movement-icon">
            <Users size={24} />
          </span>
          <div>
            <h2>Mi familia</h2>
            <p>Añade a tu pareja o tus hijos y mira lo de cada quien.</p>
          </div>
          <ChevronRight size={20} />
        </Link>
        <Link to="/analisis" className="panel more-option">
          <span className="movement-icon">
            <ChartColumn size={24} />
          </span>
          <div>
            <h2>Análisis</h2>
            <p>Mira a dónde va tu dinero, por categoría y mes a mes.</p>
          </div>
          <ChevronRight size={20} />
        </Link>
        <Link to="/presupuesto" className="panel more-option">
          <span className="movement-icon">
            <ChartPie size={24} />
          </span>
          <div>
            <h2>Presupuesto</h2>
            <p>Pon un límite al mes en las categorías que quieras cuidar.</p>
          </div>
          <ChevronRight size={20} />
        </Link>
        <Link to="/perfil" className="panel more-option">
          <span className="movement-icon">
            <User size={24} />
          </span>
          <div>
            <h2>Perfil</h2>
            <p>Tu nombre, tu correo y tus preferencias.</p>
          </div>
          <ChevronRight size={20} />
        </Link>
        <Link to="/suscripcion" className="panel more-option">
          <span className="movement-icon">
            <CreditCard size={24} />
          </span>
          <div>
            <h2>Suscripción</h2>
            <p>Tu membresía, tu forma de pago y quién la usa.</p>
          </div>
          <ChevronRight size={20} />
        </Link>
        <Link to="/recordatorios" className="panel more-option">
          <span className="movement-icon">
            <CalendarDays size={24} />
          </span>
          <div>
            <h2>Recordatorios</h2>
            <p>Tus pagos y pendientes, sin tenerlos en la cabeza.</p>
          </div>
          <ChevronRight size={20} />
        </Link>
        <Link to="/ayuda" className="panel more-option">
          <span className="movement-icon">
            <CircleHelp size={24} />
          </span>
          <div>
            <h2>Ayuda</h2>
            <p>Escríbenos por WhatsApp o correo, o envíanos tu opinión.</p>
          </div>
          <ChevronRight size={20} />
        </Link>
      </div>
    </>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Wallet,
  TrendingUp,
  PiggyBank,
  ShoppingBasket,
  Coffee,
  Briefcase,
  Wifi,
  Car,
  Sparkles,
  ArrowRight,
  Flag,
  CalendarDays,
} from "lucide-react";
import { useState } from "react";
import { PageHeading, RegisterLink, SectionLink } from "@/components/personal/shell";
import {
  available,
  initialMovements,
  money,
  pageHead,
  useDemo,
  type Movement,
} from "@/components/personal/demo";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead("Inicio", "Tu dinero más claro. Revisa tus movimientos y avanza hacia tus metas."),
  component: Home,
});
function MovementRows({ movements }: { movements: Movement[] }) {
  const icons = [ShoppingBasket, Coffee, Briefcase, Wifi, Car];
  return (
    <div className="movement-list">
      {movements.map((m, index) => {
        const Icon = icons[index % icons.length] ?? Wallet;
        return (
          <Link to="/movimientos" className="movement-row" key={m.id}>
            <span
              className={`movement-icon ${m.type === "ingreso" ? "green" : m.type === "ahorro" ? "gold" : ""}`}
            >
              <Icon size={20} />
            </span>
            <div className="movement-name">
              <strong>{m.name}</strong>
              <span>
                {m.subcategory} <span className="separator">·</span> {m.date}
              </span>
            </div>
            <strong className={`movement-amount ${m.type === "ingreso" ? "positive" : ""}`}>
              {m.type === "ingreso" ? "+" : m.type === "gasto" ? "−" : ""}
              {money(m.amount)}
            </strong>
          </Link>
        );
      })}
    </div>
  );
}
function Home() {
  const { movements } = useDemo();
  const [month, setMonth] = useState(12);
  const monthName = month === 12 ? "Diciembre" : "Noviembre";
  const added = movements.filter((m) => m.id > initialMovements.length);
  const income =
    3200 + added.filter((m) => m.type === "ingreso").reduce((sum, m) => sum + m.amount, 0);
  const expenses =
    1485.9 + added.filter((m) => m.type === "gasto").reduce((sum, m) => sum + m.amount, 0);
  const savings =
    450 + added.filter((m) => m.type === "ahorro").reduce((sum, m) => sum + m.amount, 0);
  return (
    <>
      <PageHeading
        eyebrow="UN POCO MÁS DE CLARIDAD, CADA DÍA"
        title="Tu dinero, más tranquilo."
        description="Todo lo importante, en un solo lugar."
        action={<RegisterLink />}
      />
      <div className="period-row">
        <span className="section-label">Así va tu mes</span>
        <div className="month-picker">
          <button
            aria-label="Mes anterior"
            className="icon-button"
            disabled={month === 11}
            onClick={() => setMonth(11)}
          >
            <ChevronLeft size={16} />
          </button>
          <CalendarDays size={16} />
          <span>{monthName} 2026</span>
          <button
            aria-label="Mes siguiente"
            className="icon-button"
            disabled={month === 12}
            onClick={() => setMonth(12)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <section className="summary-grid" aria-label="Resumen del mes">
        <div className="balance-card">
          <div className="balance-top">
            <span>Disponible este mes</span>
            <Wallet size={22} />
          </div>
          <div className="balance-value">
            {money(
              month === 12 ? available(income, expenses, savings) : available(3000, 1480, 350),
            )}
          </div>
          <div className="balance-note">
            <span className="balance-check">✓</span> Tus ingresos menos tus gastos y tu ahorro
          </div>
          <div className="balance-decoration" />
        </div>
        <div className="stat-card">
          <span className="stat-icon green">
            <ArrowDownLeft size={21} />
          </span>
          <span>Ingresos</span>
          <strong>{money(month === 12 ? income : 3000)}</strong>
          <small>
            <TrendingUp size={14} /> Un buen comienzo
          </small>
        </div>
        <div className="stat-card">
          <span className="stat-icon peach">
            <ArrowUpRight size={21} />
          </span>
          <span>Gastos</span>
          <strong>{money(month === 12 ? expenses : 1480)}</strong>
          <small>Lo que has usado este mes</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon violet">
            <PiggyBank size={21} />
          </span>
          <span>Ahorro</span>
          <strong>{money(month === 12 ? savings : 350)}</strong>
          <small>Ya reservado para tus sueños</small>
        </div>
      </section>
      <div className="insight-strip">
        <span className="spark-icon">
          <Sparkles size={23} />
        </span>
        <div>
          <strong>Vas a tu ritmo. Y vas bien.</strong>
          <p>Has reservado dinero para tus metas. Los pequeños pasos también son progreso.</p>
        </div>
        <span className="insight-tag">Un consejo de Menudito</span>
      </div>
      <div className="home-columns">
        <div>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Últimos movimientos</h2>
                <p>Un vistazo a lo que entra y sale.</p>
              </div>
              <SectionLink to="/movimientos">Ver todos</SectionLink>
            </div>
            {month === 12 ? (
              <MovementRows movements={movements.slice(0, 5)} />
            ) : (
              <div className="empty-state">
                El detalle de noviembre no está incluido en esta propuesta.
              </div>
            )}
            <Link to="/registrar" className="panel-bottom-link">
              + Añadir un movimiento
            </Link>
          </section>
          <section className="habit-panel">
            <span className="habit-illustration">
              <Flag size={29} />
            </span>
            <div>
              <h3>No tiene que ser perfecto.</h3>
              <p>Registrar un pequeño gasto hoy es empezar a entender mejor tu dinero.</p>
            </div>
            <Link to="/registrar" aria-label="Registrar un pequeño gasto">
              <ArrowRight size={21} />
            </Link>
          </section>
        </div>
        <div className="right-column">
          <section className="panel goal-panel">
            <div className="panel-heading">
              <h2>Un paso hacia tu meta</h2>
              <Flag size={19} />
            </div>
            <div className="goal-art">
              <span>☀</span>
              <div className="sea-line" />
              <div className="sea-line second" />
              <div className="goal-art-label">TU PRÓXIMA AVENTURA</div>
            </div>
            <div className="goal-title">
              <h3>Unas vacaciones merecidas</h3>
              <span>60%</span>
            </div>
            <p className="goal-subtitle">Momentos para ti, sin preocupaciones.</p>
            <div className="progress-track">
              <span style={{ width: "60%" }} />
            </div>
            <div className="goal-numbers">
              <strong>
                $900 <span>de $1,500</span>
              </strong>
              <small>Te faltan $600</small>
            </div>
            <Link to="/metas" className="button outline full">
              Ver mis metas <ArrowRight size={16} />
            </Link>
          </section>
          <section className="panel upcoming">
            <div className="panel-heading">
              <h2>Para tener en cuenta</h2>
              <CalendarDays size={19} />
            </div>
            <div className="reminder">
              <span className="date-tile">
                DIC<strong>20</strong>
              </span>
              <div>
                <strong>Internet de casa</strong>
                <small>En 5 días · Servicios</small>
              </div>
              <strong>$45.00</strong>
            </div>
            <p className="reminder-note">Un recordatorio hoy, una cosa menos mañana.</p>
            <SectionLink to="/mas">Ver recordatorios</SectionLink>
          </section>
        </div>
      </div>
    </>
  );
}

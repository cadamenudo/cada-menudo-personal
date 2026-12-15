import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDownLeft,
  ArrowUpRight,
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
  ChartPie,
} from "lucide-react";
import { PageHeading, SectionLink } from "@/components/personal/shell";
import { PeriodPicker } from "@/components/personal/period";
import {
  byMonth,
  formatDay,
  inRange,
  monthName,
  resolvePeriod,
  TODAY,
  totals,
} from "@/components/personal/periods";
import { available, money, pageHead, useDemo, type Movement } from "@/components/personal/demo";
import { budgetRows } from "@/components/personal/budgets";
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
                {m.subcategory} <span className="separator">·</span> {formatDay(m.date)}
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
const wholeMoney = (n: number) =>
  new Intl.NumberFormat("es-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
function Home() {
  const { movements, budgets } = useDemo();
  // El presupuesto siempre es del mes en curso; se muestra la categoría más cerca de su límite.
  const tightest = budgetRows(movements, budgets)[0];
  const period = resolvePeriod(Route.useSearch());
  const navigate = Route.useNavigate();
  const rows = movements.filter((m) => inRange(m.date, period));
  const { ingreso: income, gasto: expenses, ahorro: savings } = totals(rows);
  const several = period.months > 1;
  const average = (n: number) => `Unos ${money(n / period.months)} al mes`;
  const months = byMonth(rows, period);
  // Con pocos meses sobra sitio: barras anchas con su cifra encima.
  const roomy = months.length <= 4;
  const top = Math.max(1, ...months.flatMap((m) => [m.ingreso, m.gasto, m.ahorro]));
  const before = period.previous
    ? totals(movements.filter((m) => period.previous && inRange(m.date, period.previous))).gasto
    : 0;
  const change = before > 0 ? Math.round(((expenses - before) / before) * 100) : null;
  const balanceLabel =
    period.month === TODAY.slice(0, 7)
      ? "Disponible este mes"
      : period.month
        ? `Te quedó en ${monthName(period.month)}`
        : "Te quedó en el periodo";
  return (
    <>
      <PageHeading
        eyebrow="UN POCO MÁS DE CLARIDAD, CADA DÍA"
        title="Tu dinero, más tranquilo."
        description="Todo lo importante, en un solo lugar."
      />
      <div className="period-row">
        <span className="section-label">{several ? "Así va tu periodo" : "Así va tu mes"}</span>
        <PeriodPicker period={period} onChange={(next) => void navigate({ search: next })} />
      </div>
      <section className="summary-grid" aria-label="Resumen del periodo">
        <div className="balance-card">
          <div className="balance-top">
            <span>{balanceLabel}</span>
            <Wallet size={22} />
          </div>
          <div className="balance-value">{money(available(income, expenses, savings))}</div>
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
          <strong>{money(income)}</strong>
          <small>
            <TrendingUp size={14} /> {several ? average(income) : "Un buen comienzo"}
          </small>
        </div>
        <div className="stat-card">
          <span className="stat-icon peach">
            <ArrowUpRight size={21} />
          </span>
          <span>Gastos</span>
          <strong>{money(expenses)}</strong>
          <small>{several ? average(expenses) : "Lo que has usado este mes"}</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon violet">
            <PiggyBank size={21} />
          </span>
          <span>Ahorro</span>
          <strong>{money(savings)}</strong>
          <small>{several ? average(savings) : "Ya reservado para tus sueños"}</small>
        </div>
      </section>
      <div className="insight-strip">
        <span className="spark-icon">
          <Sparkles size={23} />
        </span>
        <div>
          <strong>
            {change !== null && change > 0
              ? "Un vistazo a tus gastos."
              : "Vas a tu ritmo. Y vas bien."}
          </strong>
          <p>
            {change === null || !period.previous
              ? "Has reservado dinero para tus metas. Los pequeños pasos también son progreso."
              : change === 0
                ? `Gastaste lo mismo que en ${period.previous.label}.`
                : `Gastaste ${Math.abs(change)} % ${change < 0 ? "menos" : "más"} que en ${period.previous.label}.`}
          </p>
        </div>
        <span className="insight-tag">Un consejo de Menudito</span>
      </div>
      {months.length > 1 && (
        <section className="panel month-chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Mes a mes</h2>
              <p>Lo que entró, lo que salió y lo que guardaste.</p>
            </div>
            <div className="chart-legend">
              <span className="ingreso">Ingresos</span>
              <span className="gasto">Gastos</span>
              <span className="ahorro">Ahorro</span>
            </div>
          </div>
          <ul
            className={roomy ? "month-chart roomy" : "month-chart"}
            style={{ gridTemplateColumns: `repeat(${months.length}, 1fr)` }}
          >
            {months.map((m) => (
              <li
                key={m.month}
                aria-label={`${m.label}: ingresos ${money(m.ingreso)}, gastos ${money(m.gasto)}, ahorro ${money(m.ahorro)}`}
                title={`Ingresos ${money(m.ingreso)} · Gastos ${money(m.gasto)} · Ahorro ${money(m.ahorro)}`}
              >
                <div className="bars" aria-hidden="true">
                  {(["ingreso", "gasto", "ahorro"] as const).map((kind) => (
                    <span
                      key={kind}
                      className={kind}
                      style={{ height: `${(m[kind] / top) * 100}%` }}
                    >
                      {roomy && <b>{wholeMoney(m[kind])}</b>}
                    </span>
                  ))}
                </div>
                <small>{m.label}</small>
              </li>
            ))}
          </ul>
        </section>
      )}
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
            {rows.length > 0 ? (
              <MovementRows movements={rows.slice(0, 5)} />
            ) : (
              <div className="empty-state">No hay movimientos en este periodo.</div>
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
          {tightest && (
            <section className="panel budget-card">
              <div className="panel-heading">
                <h2>Tu presupuesto de {monthName(TODAY.slice(0, 7))}</h2>
                <ChartPie size={19} />
              </div>
              <div className="budget-name">
                <strong>{tightest.category}</strong>
                <span>
                  {money(tightest.spent)} de {money(tightest.limit)}
                </span>
              </div>
              <div className={`progress-track budget-track ${tightest.state}`}>
                <span style={{ width: `${Math.min(100, tightest.used * 100)}%` }} />
              </div>
              <p className={`budget-state ${tightest.state}`}>
                {tightest.state === "pasado"
                  ? `Te pasaste ${money(-tightest.left)}`
                  : tightest.state === "cerca"
                    ? `Cerca del límite · quedan ${money(tightest.left)}`
                    : `Te quedan ${money(tightest.left)}`}
              </p>
              <SectionLink to="/presupuesto">Ver presupuesto</SectionLink>
            </section>
          )}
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

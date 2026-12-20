import { Link, useNavigate, useRouterState, useSearch } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import personalLogo from "../../assets/personal-logo-transparente.png.asset.json";
import { useDemo } from "./demo";
import { EVERYONE, ME, personFilter, SHARED } from "./people";
import { dueLabel, groupReminders, needsAttention } from "./reminders";
import { TODAY, formatDay } from "./periods";
import { SUPPORT_WHATSAPP } from "./feedback";
import {
  House,
  ArrowLeft,
  ArrowLeftRight,
  Plus,
  Flag,
  Ellipsis,
  ChevronDown,
  Bell,
  Sprout,
  ArrowUpRight,
  CircleHelp,
  X,
  LogOut,
  ChartPie,
} from "lucide-react";
const items = [
  { to: "/" as const, label: "Inicio", icon: House },
  { to: "/movimientos" as const, label: "Movimientos", icon: ArrowLeftRight },
  { to: "/registrar" as const, label: "Registrar", icon: Plus },
  { to: "/metas" as const, label: "Metas", icon: Flag },
  { to: "/mas" as const, label: "Más", icon: Ellipsis },
];
// Vista previa del proyecto Cada Menudo Business Compass (aún sin publicar).
const BUSINESS_URL = "https://id-preview--f9c77cd4-8551-48ac-bf64-e3466109287d.lovable.app";
export function PersonalShell({ children }: { children: ReactNode }) {
  const location = useRouterState({ select: (s) => s.location.pathname });
  // Categorías y Presupuesto viven dentro de Más, así que Más queda marcado mientras se consulta.
  const path =
    location === "/categorias" ||
    location === "/presupuesto" ||
    location === "/analisis" ||
    location === "/familia" ||
    location === "/perfil" ||
    location === "/suscripcion" ||
    location === "/recordatorios" ||
    location === "/ayuda" ||
    location === "/terminos" ||
    location === "/privacidad"
      ? "/mas"
      : location;
  // En computadora Análisis tiene su propia entrada; en móvil se llega desde Inicio y Más.
  const sidePath = location === "/analisis" ? location : path;
  const sideItems = [
    ...items.slice(0, 2),
    { to: "/analisis" as const, label: "Análisis", icon: ChartPie },
    ...items.slice(3),
  ];
  const [panel, setPanel] = useState<"" | "notice" | "account" | "exit" | "space">("");
  const toggle = (name: "notice" | "account" | "exit") => setPanel(panel === name ? "" : name);
  // El selector del menú elige de quién se ve el dinero, como «Negocio activo» en Business.
  const { people, family, me, setViewer, canShare, reminders, money } = useDemo();
  // La campana cuenta lo vencido y lo de hoy; si no hay nada, enseña lo siguiente.
  const attention = needsAttention(reminders, TODAY);
  const noticeRows =
    attention.length > 0
      ? attention.slice(0, 3)
      : groupReminders(reminders, TODAY).proximos.slice(0, 1);
  const viewer = family.find((p) => p.id === me);
  const search = useSearch({ strict: false });
  const navigate = useNavigate();
  const who =
    people.length === 1
      ? (people[0]?.id ?? ME)
      : (personFilter(search.persona, people) ??
        (canShare ? EVERYONE : (people[0]?.id ?? EVERYONE)));
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand" aria-label="Cada Menudo Personal · Inicio">
          <img
            src={personalLogo.url}
            alt="Cada Menudo Personal"
            width={1132}
            height={245}
            fetchPriority="high"
          />
        </Link>
        <label className="space-picker">
          Espacio activo
          <span className="space-select">
            <select
              value={who}
              onChange={(e) =>
                void navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, persona: e.target.value }),
                })
              }
            >
              {canShare && people.length > 1 && <option value={EVERYONE}>Toda la familia</option>}
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
              {canShare && people.length > 1 && <option value={SHARED}>Compartido</option>}
            </select>
            <ChevronDown size={17} />
          </span>
        </label>
        <Link to="/registrar" className="button primary sidebar-register">
          <Plus size={19} /> Registrar movimiento
        </Link>
        <div className="nav-caption">TU DINERO, EN ORDEN</div>
        <nav aria-label="Navegación principal">
          {sideItems.map((i) => (
            <Link key={i.to} to={i.to} className={`side-link ${sidePath === i.to ? "active" : ""}`}>
              <i.icon size={20} />
              {i.label}
              {sidePath === i.to && <span className="active-dot" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-tip">
          <span className="tip-icon">
            <Sprout size={21} />
          </span>
          <strong>
            Pequeños pasos.
            <br />
            Grandes cambios.
          </strong>
        </div>
        <Link className="help-link" to="/mas">
          <CircleHelp size={18} /> Ayuda y más
        </Link>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <span className="desktop-breadcrumb">
            Mi espacio <span>/</span>{" "}
            <strong>
              {location === "/categorias"
                ? "Categorías"
                : location === "/presupuesto"
                  ? "Presupuesto"
                  : location === "/familia"
                    ? "Mi familia"
                    : location === "/recordatorios"
                      ? "Recordatorios"
                      : location === "/ayuda"
                        ? "Ayuda"
                        : location === "/terminos"
                          ? "Términos"
                          : location === "/privacidad"
                            ? "Privacidad"
                      : (sideItems.find((i) => i.to === sidePath)?.label ?? "Personal")}
            </strong>
          </span>
          <Link to="/" className="mobile-brand" aria-label="Cada Menudo Personal · Inicio">
            <img src={personalLogo.url} alt="Cada Menudo Personal" width={1132} height={245} fetchPriority="high" />
          </Link>
          <div className="topbar-actions">
            <span className="demo-badge">Propuesta navegable</span>
            <button
              className="icon-button"
              aria-label={
                attention.length > 0
                  ? `Ver notificaciones: ${attention.length} por atender`
                  : "Ver notificaciones"
              }
              onClick={() => toggle("notice")}
            >
              <Bell size={20} />
              {attention.length > 0 && <span className="notification-dot" />}
            </button>
            <button
              className="account-pill"
              aria-haspopup="menu"
              aria-expanded={panel === "account"}
              aria-label="Mi cuenta"
              onClick={() => toggle("account")}
            >
              <span className="avatar">CM</span>
              <span className="pill-text">Mi cuenta</span>
              <ChevronDown size={17} />
            </button>
            <button className="exit-pill" aria-label="Salir" onClick={() => toggle("exit")}>
              <LogOut size={17} />
              <span className="pill-text">Salir</span>
            </button>
          </div>
        </header>
        {panel === "account" && (
          <div className="notification-panel account-menu" role="menu">
            <small>Espacio de ejemplo</small>
            <Link role="menuitem" to="/perfil" onClick={() => setPanel("")}>
              Perfil
            </Link>
            <Link role="menuitem" to="/suscripcion" onClick={() => setPanel("")}>
              Suscripción
            </Link>
            {/* Abre el proyecto Cada Menudo Business Compass; cambiar BUSINESS_URL cuando se publique. */}
            <a
              role="menuitem"
              href={BUSINESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setPanel("")}
            >
              Ir a Cada Menudo Business
            </a>
          </div>
        )}
        {(panel === "notice" || panel === "exit" || panel === "space") && (
          <div className="notification-panel" role="status">
            <button aria-label="Cerrar aviso" className="icon-button" onClick={() => setPanel("")}>
              <X size={17} />
            </button>
            {panel === "notice" ? (
              <>
                <strong>
                  {attention.length > 0
                    ? attention.length === 1
                      ? "Tienes 1 recordatorio por atender"
                      : `Tienes ${attention.length} recordatorios por atender`
                    : "Todo a su tiempo"}
                </strong>
                {noticeRows.length === 0 && <p>No tienes recordatorios pendientes.</p>}
                <ul className="notice-list">
                  {noticeRows.map((r) => (
                    <li key={r.id}>
                      <span>{r.title}</span>
                      <small>
                        {formatDay(r.date)} · {dueLabel(r.date, TODAY)}
                        {r.amount !== null && ` · ${money(r.amount)}`}
                      </small>
                    </li>
                  ))}
                </ul>
                <Link to="/recordatorios" className="text-link" onClick={() => setPanel("")}>
                  Ver recordatorios
                </Link>
              </>
            ) : panel === "space" ? (
              <>
                <strong>Aquí pasarías a Cada Menudo Business</strong>
                <p>Con la misma membresía cambias entre tu espacio personal y tu negocio.</p>
                <small>Vista de ejemplo</small>
              </>
            ) : (
              <>
                <strong>Aquí cerrarías tu sesión</strong>
                <p>En esta propuesta no hay una cuenta real, así que no hay sesión que cerrar.</p>
                <small>Vista de ejemplo</small>
              </>
            )}
          </div>
        )}
        {viewer && me !== ME && (
          <div className="viewer-banner" role="status">
            <span>
              Vista de ejemplo: así ve la app <strong>{viewer.name}</strong>.
            </span>
            <button className="text-link" onClick={() => setViewer(ME)}>
              Volver a mi vista
            </button>
          </div>
        )}
        <main className="page-content" data-testid={ready ? "app-ready" : "app-loading"}>
          {path === "/mas" && location !== "/mas" && (
            <Link to="/mas" className="button outline back-link">
              <ArrowLeft size={16} /> Volver a Más
            </Link>
          )}
          {children}
          <footer className="page-footer">
            <span>Datos de ejemplo · No se guardan al recargar</span>
            <span className="legal-links">
              <Link to="/terminos">Términos</Link> y <Link to="/privacidad">Privacidad</Link> /{" "}
              <a href="mailto:tech@cadamenudo.com">tech@cadamenudo.com</a>
              {" / "}
              <a href={SUPPORT_WHATSAPP} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </span>
          </footer>
        </main>
      </div>
      <nav className="mobile-nav" aria-label="Navegación móvil">
        {items.map((i) => (
          <Link
            to={i.to}
            key={i.to}
            className={`${path === i.to ? "active" : ""} ${i.to === "/registrar" ? "register-nav" : ""}`}
          >
            <span>
              <i.icon size={22} />
            </span>
            {i.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function SectionLink({
  to,
  children,
}: {
  to: "/" | "/movimientos" | "/metas" | "/mas" | "/presupuesto" | "/analisis" | "/recordatorios";
  children: ReactNode;
}) {
  return (
    <Link className="text-link" to={to}>
      {children}
      <ArrowUpRight size={16} />
    </Link>
  );
}

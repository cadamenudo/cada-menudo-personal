import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import personalLogo from "../../assets/personal-logo.png.asset.json";
import {
  House,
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
} from "lucide-react";
const items = [
  { to: "/" as const, label: "Inicio", icon: House },
  { to: "/movimientos" as const, label: "Movimientos", icon: ArrowLeftRight },
  { to: "/registrar" as const, label: "Registrar", icon: Plus },
  { to: "/metas" as const, label: "Metas", icon: Flag },
  { to: "/mas" as const, label: "Más", icon: Ellipsis },
];
export function PersonalShell({ children }: { children: ReactNode }) {
  const location = useRouterState({ select: (s) => s.location.pathname });
  // Categorías vive dentro de Más, así que Más queda marcado mientras se consulta.
  const path = location === "/categorias" ? "/mas" : location;
  const [notice, setNotice] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand" aria-label="Cada Menudo Personal · Inicio">
          <img
            src={personalLogo.url}
            alt="Cada Menudo Personal"
            width={1012}
            height={483}
            fetchPriority="high"
          />
        </Link>
        <div className="space-label">
          <span className="space-dot" /> Mi espacio personal <ChevronDown size={15} />
        </div>
        <div className="nav-caption">TU DINERO, EN ORDEN</div>
        <nav aria-label="Navegación principal">
          {items
            .filter((i) => i.to !== "/registrar")
            .map((i) => (
              <Link key={i.to} to={i.to} className={`side-link ${path === i.to ? "active" : ""}`}>
                <i.icon size={20} />
                {i.label}
                {path === i.to && <span className="active-dot" />}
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
          <p>Cada menudo cuenta para la vida que quieres.</p>
        </div>
        <Link className="help-link" to="/mas">
          <CircleHelp size={18} /> Ayuda y más
        </Link>
        <div className="sidebar-profile">
          <span className="avatar">CM</span>
          <div>
            <strong>Mi cuenta</strong>
            <small>Espacio de ejemplo</small>
          </div>
          <Link to="/mas" aria-label="Ver opciones de cuenta">
            <Ellipsis size={20} />
          </Link>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <span className="desktop-breadcrumb">
            Mi espacio <span>/</span>{" "}
            <strong>
              {location === "/categorias"
                ? "Categorías"
                : (items.find((i) => i.to === path)?.label ?? "Personal")}
            </strong>
          </span>
          <Link to="/" className="mobile-brand" aria-label="Cada Menudo Personal · Inicio">
            <img src={personalLogo.url} alt="Cada Menudo Personal" width={1012} height={483} />
          </Link>
          <div className="topbar-actions">
            <span className="demo-badge">Propuesta navegable</span>
            <button
              className="icon-button"
              aria-label="Ver notificaciones"
              onClick={() => setNotice(!notice)}
            >
              <Bell size={20} />
              <span className="notification-dot" />
            </button>
            <Link to="/mas" className="avatar" aria-label="Mi cuenta">
              CM
            </Link>
          </div>
        </header>
        {notice && (
          <div className="notification-panel">
            <button
              aria-label="Cerrar notificaciones"
              className="icon-button"
              onClick={() => setNotice(false)}
            >
              <X size={17} />
            </button>
            <strong>Todo a su tiempo</strong>
            <p>Tu próximo pago de internet es el 20 de diciembre.</p>
            <small>Recordatorio de ejemplo</small>
          </div>
        )}
        <main className="page-content" data-testid={ready ? "app-ready" : "app-loading"}>
          {children}
          <footer className="page-footer">
            <span>
              <Sprout size={14} /> Cada menudo cuenta.
            </span>
            <span>Datos de ejemplo · No se guardan al recargar</span>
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
export function RegisterLink() {
  return (
    <Link to="/registrar" className="button primary">
      <Plus size={19} /> Registrar movimiento
    </Link>
  );
}
export function SectionLink({
  to,
  children,
}: {
  to: "/" | "/movimientos" | "/metas" | "/mas";
  children: ReactNode;
}) {
  return (
    <Link className="text-link" to={to}>
      {children}
      <ArrowUpRight size={16} />
    </Link>
  );
}

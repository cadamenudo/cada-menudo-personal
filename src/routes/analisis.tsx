import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowDownLeft, ArrowUpRight, PiggyBank, ChevronDown, ChevronRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/personal/shell";
import { PeriodPicker } from "@/components/personal/period";
import { pageHead, useDemo } from "@/components/personal/demo";
import { kindLabel, kinds, type Kind } from "@/components/personal/categories";
import { breakdown, groupSlices, monthlyShare } from "@/components/personal/analysis";
import { PersonFilter } from "@/components/personal/person";
import { forPerson, personFilter } from "@/components/personal/people";
import {
  addMonths,
  byMonth,
  FIRST_MONTH,
  inRange,
  monthName,
  resolvePeriod,
} from "@/components/personal/periods";
export const Route = createFileRoute("/analisis")({
  validateSearch: (s: Record<string, unknown>): { tipo?: string; cat?: string } => ({
    ...(typeof s["tipo"] === "string" ? { tipo: s["tipo"] } : {}),
    ...(typeof s["cat"] === "string" ? { cat: s["cat"] } : {}),
  }),
  head: () =>
    pageHead("Análisis", "Mira a dónde va tu dinero: por categoría, por subcategoría y mes a mes."),
  component: Analysis,
});
const COLORS = 8;
const R = 42;
const C = 2 * Math.PI * R;
const percent = (share: number) => `${Math.round(share * 100)} %`;
const ofWhat: Record<Kind, string> = {
  ingreso: "tus ingresos",
  gasto: "tus gastos",
  ahorro: "tu ahorro",
};
function Analysis() {
  const { movements: everything, people, canShare, wholeMoney } = useDemo();
  const money = wholeMoney;
  const search = Route.useSearch();
  const who = personFilter(search.persona, people);
  const movements = forPerson(everything, who);
  const navigate = Route.useNavigate();
  const period = resolvePeriod(search);
  const kind: Kind = kinds.find((k) => k === search.tipo) ?? "gasto";
  const rows = movements.filter((m) => inRange(m.date, period));
  const categories = breakdown(rows, kind);
  // Una categoría que no tiene movimientos en el periodo no se puede abrir.
  const cat = categories.find((c) => c.name === search.cat)?.name;
  const slices = cat ? breakdown(rows, kind, cat) : categories;
  const total = Math.round(slices.reduce((sum, s) => sum + s.total, 0) * 100) / 100;
  const top = slices[0];
  const picked = (m: { type: Kind; category: string }) =>
    m.type === kind && (!cat || m.category === cat);
  // Con un solo mes elegido, la evolución muestra los seis meses hasta ese mes.
  const firstMonth = period.from.slice(0, 7);
  const lastMonth = period.to.slice(0, 7);
  const single = firstMonth === lastMonth;
  const start = addMonths(lastMonth, -5);
  const chartRange = single
    ? { from: `${start < FIRST_MONTH ? FIRST_MONTH : start}-01`, to: period.to }
    : period;
  const months = byMonth(
    movements.filter((m) => picked(m) && inRange(m.date, chartRange)),
    chartRange,
  );
  const highest = Math.max(1, ...months.map((m) => m[kind]));
  const roomy = months.length <= 6;
  const before = period.previous
    ? movements
        .filter((m) => picked(m) && period.previous && inRange(m.date, period.previous))
        .reduce((sum, m) => sum + m.amount, 0)
    : 0;
  const change = before > 0 ? Math.round(((total - before) / before) * 100) : null;
  const what = cat ?? kindLabel[kind].toLowerCase();
  const scope = JSON.stringify([kind, cat, who, period.from, period.to]);
  // Con muchas categorías, la dona y la lista muestran las principales y agrupan el resto.
  const { shown, rest, others } = groupSlices(slices);
  const REST = "\u0000resto";
  const noun = cat ? "subcategorías" : "categorías";
  const restLabel = `Otras ${rest.length} ${noun}`;
  const donutSlices = others ? [...shown, { ...others, name: REST }] : shown;
  const tone = (name: string) => {
    const i = shown.findIndex((s) => s.name === name);
    return i < 0 ? "viz-rest" : `viz-${(i % COLORS) + 1}`;
  };
  const label = (name: string) => (name === REST ? restLabel : name);
  const [expanded, setExpanded] = useState("");
  const showRest = expanded === JSON.stringify([kind, cat]);
  const toggleRest = () => setExpanded(showRest ? "" : JSON.stringify([kind, cat]));
  const [selection, setSelection] = useState<{
    scope: string;
    chart: "donut" | "month";
    name: string;
  } | null>(null);
  const active = selection?.scope === scope ? selection : null;
  const selectedSlice =
    active?.chart === "donut" ? donutSlices.find((s) => s.name === active.name) : undefined;
  const selectedMonth =
    active?.chart === "month" ? months.find((m) => m.month === active.name) : undefined;
  const monthlyTotal = months.reduce((sum, m) => sum + m[kind], 0);
  const select = (chart: "donut" | "month", name: string) => setSelection({ scope, chart, name });
  const clear = () => setSelection(null);
  function openCategory(name: string) {
    return navigate({ search: { tipo: kind, cat: name }, resetScroll: false });
  }
  function openSlice(name: string) {
    if (name === REST) {
      setExpanded(JSON.stringify([kind, cat]));
    } else if (cat) {
      void navigate({ to: "/movimientos", search: { q: name, tipo: kind } });
    } else {
      void openCategory(name);
    }
  }
  let offset = 0;
  return (
    <div className="analysis-view">
      <PageHeading
        eyebrow="TU DINERO, A LA VISTA"
        title="Mira a dónde va tu dinero."
        description="Por categoría, por subcategoría y mes a mes."
      />
      <div className="period-row">
        <div className="filter-tabs kind-tabs analysis-tabs kind-filters">
          {kinds.map((k) => (
            <button
              key={k}
              aria-pressed={k === kind}
              className={`${k}${k === kind ? " selected" : ""}`}
              onClick={() => void navigate({ search: { tipo: k } })}
            >
              <span className={`type-icon ${k === "ingreso" ? "green" : k === "gasto" ? "peach" : "violet"}`} aria-hidden="true">
                {k === "ingreso" ? <ArrowDownLeft size={18} /> : k === "gasto" ? <ArrowUpRight size={18} /> : <PiggyBank size={18} />}
              </span>
              {kindLabel[k]}
            </button>
          ))}
        </div>
        <PeriodPicker
          period={period}
          onChange={(next) =>
            void navigate({ search: { ...next, tipo: kind, ...(cat ? { cat } : {}) } })
          }
        />
      </div>
      <PersonFilter
        people={people}
        value={who}
        shared={canShare}
        onChange={(persona) =>
          void navigate({ search: { tipo: kind, ...(cat ? { cat } : {}), persona } })
        }
      />
      {top ? (
        <>
          <div className="insight-strip analysis-insight">
            <span className="spark-icon">
              <Sparkles size={23} />
            </span>
            <div>
              <strong>
                «{top.name}» es el {percent(top.share)} de {cat ?? ofWhat[kind]}.
              </strong>
              <p>
                {change === null || !period.previous
                  ? `En total, ${money(total)} en ${what} durante este periodo.`
                  : change === 0
                    ? `En ${what} va igual que en ${period.previous.label}.`
                    : `En ${what} va ${Math.abs(change)} % ${change < 0 ? "menos" : "más"} que en ${period.previous.label}.`}
              </p>
            </div>
            <span className="insight-tag">Un consejo de Menudito</span>
          </div>
          <section className="panel analysis-panel">
            <div className="panel-heading">
              <div>
                <h2>{cat ? `${cat}, por subcategoría` : `${kindLabel[kind]} por categoría`}</h2>
                <p>
                  {cat
                    ? "Toca una subcategoría para ver sus movimientos."
                    : "Toca una categoría para ver sus subcategorías."}
                </p>
              </div>
              {cat && (
                <button
                  type="button"
                  className="text-link"
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => void navigate({ search: { tipo: kind }, resetScroll: false })}
                >
                  <ArrowLeft size={16} /> Volver a todas
                </button>
              )}
            </div>
            <div className="analysis-grid">
              <div
                className="donut-summary"
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") clear();
                }}
              >
                <div className="donut">
                  <svg viewBox="0 0 120 120" role="group" aria-label={`Reparto de ${what}`}>
                    <g transform="rotate(-90 60 60)">
                      {donutSlices.map((s) => {
                        const length = Math.max(
                          0,
                          s.share * C - (donutSlices.length > 1 ? 1.5 : 0),
                        );
                        const dash = offset;
                        offset += s.share * C;
                        return (
                          <circle
                            key={s.name}
                            className={tone(s.name)}
                            cx="60"
                            cy="60"
                            r={R}
                            fill="none"
                            strokeWidth="17"
                            strokeDasharray={`${length} ${C}`}
                            strokeDashoffset={-dash}
                            role="button"
                            tabIndex={0}
                            aria-label={`Detalle de ${label(s.name)}: ${money(s.total)}, ${percent(s.share)}`}
                            aria-describedby={
                              selectedSlice?.name === s.name ? "donut-detail" : undefined
                            }
                            aria-pressed={selectedSlice?.name === s.name}
                            onPointerEnter={(e) => {
                              if (e.pointerType === "mouse") select("donut", s.name);
                            }}
                            onFocus={() => select("donut", s.name)}
                            onBlur={clear}
                            onPointerDown={(e) => e.preventDefault()}
                            onClick={() => openSlice(s.name)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                openSlice(s.name);
                              }
                              if (e.key === "Escape") clear();
                            }}
                          />
                        );
                      })}
                    </g>
                  </svg>
                </div>
                <div className="donut-readout-slot">
                  {selectedSlice ? (
                    <div
                      id="donut-detail"
                      role="tooltip"
                      className={`donut-detail ${tone(selectedSlice.name)}`}
                    >
                      <span>{label(selectedSlice.name)}</span>
                      <strong>{money(selectedSlice.total)}</strong>
                      <b>{percent(selectedSlice.share)}</b>
                      <small>de {cat ?? ofWhat[kind]}</small>
                    </div>
                  ) : (
                    <div className={`donut-detail donut-total chart-readout ${kind}`}>
                      <span>Total</span>
                      <strong>{wholeMoney(total)}</strong>
                      <b>100 %</b>
                      <small>Pasa el cursor o toca una porción.</small>
                    </div>
                  )}
                </div>
              </div>
              <div className="analysis-details">
                {cat && <h3>Subcategorías de {cat}</h3>}
                <ul className="slice-list">
                  {(showRest ? [...shown, ...rest] : shown).map((s, i) => {
                    const body = (
                      <>
                        <span className={`slice-dot ${tone(s.name)}`} />
                        <span className="slice-name">
                          <strong>{s.name}</strong>
                          <span className="slice-bar">
                            <span
                              className={tone(s.name)}
                              style={{ width: `${Math.max(2, s.share * 100)}%` }}
                            />
                          </span>
                        </span>
                        <span className="slice-figures">
                          <strong>{money(s.total)}</strong>
                          <span>{percent(s.share)}</span>
                        </span>
                        <ChevronRight size={18} />
                      </>
                    );
                    return (
                      <li key={s.name} className={i >= shown.length ? "rest-row" : undefined}>
                        {cat ? (
                          <Link
                            to="/movimientos"
                            search={{ q: s.name, tipo: kind }}
                            aria-label={`Ver movimientos de ${s.name}`}
                          >
                            {body}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Ver subcategorías de ${s.name}`}
                            onPointerDown={(e) => e.preventDefault()}
                            onClick={() => void openCategory(s.name)}
                          >
                            {body}
                          </button>
                        )}
                      </li>
                    );
                  })}
                  {others && (
                    <li className="rest-toggle">
                      <button
                        type="button"
                        aria-expanded={showRest}
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={toggleRest}
                      >
                        <span className="slice-dot viz-rest" />
                        <span className="slice-name">
                          <strong>{showRest ? "Ver menos" : restLabel}</strong>
                        </span>
                        <span className="slice-figures">
                          <strong>{money(others.total)}</strong>
                          <span>{percent(others.share)}</span>
                        </span>
                        <ChevronDown size={18} className={showRest ? "turned" : ""} />
                      </button>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </section>
          <section className="panel month-chart-panel">
            <div className="panel-heading">
              <div>
                <h2>{cat ?? kindLabel[kind]}, mes a mes</h2>
                <p>
                  {single ? "Los últimos meses, para comparar." : "En el periodo elegido."} Pasa el
                  cursor o toca una barra para ver el detalle.
                </p>
              </div>
            </div>
            <ul
              className={roomy ? "month-chart roomy single" : "month-chart single"}
              style={{ gridTemplateColumns: `repeat(${months.length}, 1fr)` }}
            >
              {months.map((m) => (
                <li key={m.month}>
                  <button
                    type="button"
                    className="month-detail-button"
                    aria-label={`Detalle de ${m.month}: ${money(m[kind])}`}
                    aria-pressed={selectedMonth?.month === m.month}
                    aria-describedby={selectedMonth?.month === m.month ? "month-detail" : undefined}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") select("month", m.month);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === "mouse") clear();
                    }}
                    onFocus={() => select("month", m.month)}
                    onBlur={clear}
                    onClick={() => select("month", m.month)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") clear();
                    }}
                  >
                    <div className="bars" aria-hidden="true">
                      <span className={kind} style={{ height: `${(m[kind] / highest) * 100}%` }}>
                        {roomy && <b>{wholeMoney(m[kind])}</b>}
                      </span>
                    </div>
                    <small>{m.label}</small>
                  </button>
                </li>
              ))}
            </ul>
            <div className="month-detail-slot">
              {selectedMonth && (
                <div id="month-detail" role="tooltip" className={`chart-readout ${kind}`}>
                  <strong>
                    {monthName(selectedMonth.month)} {selectedMonth.month.slice(0, 4)}
                  </strong>
                  <b>{money(selectedMonth[kind])}</b>
                  <span>
                    {percent(monthlyShare(selectedMonth[kind], monthlyTotal))} de{" "}
                    {cat ?? ofWhat[kind]} en los meses mostrados
                  </span>
                </div>
              )}
            </div>
          </section>
        </>
      ) : (
        <section className="panel">
          <div className="empty-state">
            No hay {kindLabel[kind].toLowerCase()} en este periodo. Prueba con otro periodo u otra
            persona.
          </div>
        </section>
      )}
    </div>
  );
}

import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { addMonths, FIRST_MONTH, TODAY, type Period, type PeriodSearch } from "./periods";

const current = TODAY.slice(0, 7);
export function PeriodPicker({
  period,
  onChange,
}: {
  period: Period;
  onChange: (next: PeriodSearch) => void;
}) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(period.key === "fechas");
  const [from, setFrom] = useState(period.from);
  const [to, setTo] = useState(period.to > TODAY ? TODAY : period.to);
  const choose = (next: PeriodSearch) => {
    onChange(next);
    setOpen(false);
    setCustom(false);
  };
  const options = [
    {
      label: "Este mes",
      checked: period.month === current,
      next: { periodo: "mes", mes: current },
    },
    {
      label: "Mes anterior",
      checked: period.month === addMonths(current, -1),
      next: { periodo: "mes", mes: addMonths(current, -1) },
    },
    {
      label: "Últimos 3 meses",
      checked: period.key === "3m",
      next: { periodo: "3m", mes: current },
    },
    { label: "Este año", checked: period.key === "anio", next: { periodo: "anio", mes: current } },
  ];
  return (
    <div className="period-picker">
      <div className="month-picker">
        <button
          aria-label="Mes anterior"
          className="icon-button"
          disabled={!period.month || period.month <= FIRST_MONTH}
          onClick={() =>
            period.month && choose({ periodo: "mes", mes: addMonths(period.month, -1) })
          }
        >
          <ChevronLeft size={16} />
        </button>
        <button
          className="period-button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Periodo: ${period.label}`}
          onClick={() => setOpen(!open)}
        >
          <CalendarDays size={16} />
          <span>{period.label}</span>
          <ChevronDown size={15} />
        </button>
        <button
          aria-label="Mes siguiente"
          className="icon-button"
          disabled={!period.month || period.month >= current}
          onClick={() =>
            period.month && choose({ periodo: "mes", mes: addMonths(period.month, 1) })
          }
        >
          <ChevronRight size={16} />
        </button>
      </div>
      {open && (
        <div className="period-menu" role="menu" aria-label="Elegir periodo">
          {options.map((o) => (
            <button
              key={o.label}
              role="menuitemradio"
              aria-checked={o.checked}
              onClick={() => choose(o.next)}
            >
              {o.label}
              {o.checked && <Check size={15} />}
            </button>
          ))}
          <button
            role="menuitemradio"
            aria-checked={period.key === "fechas"}
            onClick={() => setCustom(!custom)}
          >
            Elegir fechas
            {period.key === "fechas" && <Check size={15} />}
          </button>
          {custom && (
            <form
              className="period-dates"
              onSubmit={(e) => {
                e.preventDefault();
                if (from && to && from <= to) choose({ periodo: "fechas", desde: from, hasta: to });
              }}
            >
              <label>
                Desde
                <input
                  type="date"
                  required
                  min={`${FIRST_MONTH}-01`}
                  max={to || TODAY}
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
              </label>
              <label>
                Hasta
                <input
                  type="date"
                  required
                  min={from || `${FIRST_MONTH}-01`}
                  max={TODAY}
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
              </label>
              <button type="submit" className="button primary">
                Aplicar
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

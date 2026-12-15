import * as Dialog from "@radix-ui/react-dialog";
import { Check, Search, X } from "lucide-react";
import { useState } from "react";
import { useDemo } from "./demo";
import { currencyFor, currencySearch, formatMoney, type CurrencyCode } from "./currencies";

export function CurrencyPicker() {
  const { currency, setCurrency } = useDemo();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<CurrencyCode>(currency.code);
  const [query, setQuery] = useState("");
  const selected = currencyFor(draft);
  const options = currencySearch(query);
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setDraft(currency.code);
          setQuery("");
        }
        setOpen(next);
      }}
    >
      <div className="currency-current">
        <span>
          <b>
            {currency.symbol} · {currency.code}
          </b>
          <small>{currency.name}</small>
        </span>
        <Dialog.Trigger asChild>
          <button type="button" className="button outline small">
            Cambiar moneda
          </button>
        </Dialog.Trigger>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="goal-modal-overlay" />
        <Dialog.Content className="goal-modal currency-modal">
          <Dialog.Title className="goal-modal-title">Seleccionar moneda</Dialog.Title>
          <Dialog.Description className="goal-modal-description">
            Elige la moneda de tus cuentas. Cambia el símbolo, sin convertir los importes.
          </Dialog.Description>
          <Dialog.Close className="icon-button goal-modal-close" aria-label="Cerrar ventana">
            <X size={20} />
          </Dialog.Close>
          <label className="search-field currency-search">
            <Search size={18} />
            <input
              aria-label="Buscar moneda"
              placeholder="Nombre, código o símbolo…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="currency-options" role="radiogroup" aria-label="Monedas disponibles">
            {options.map((c) => (
              <label className="currency-option" key={c.code}>
                <input
                  type="radio"
                  name="moneda"
                  value={c.code}
                  checked={draft === c.code}
                  onChange={() => setDraft(c.code)}
                />
                <span className="currency-symbol" aria-hidden="true">
                  {c.symbol}
                </span>
                <span className="currency-name">
                  <b>{c.code}</b>
                  <small>{c.name}</small>
                </span>
                <Check className="currency-check" size={18} aria-hidden="true" />
              </label>
            ))}
            {options.length === 0 && (
              <p className="currency-empty">
                No encontramos esa moneda. Prueba otro nombre o código.
              </p>
            )}
          </div>
          <div className="currency-preview">
            <span>Así se verán tus importes · {selected.code}</span>
            <strong>{formatMoney(1234.56, draft)}</strong>
          </div>
          <div className="goal-modal-actions">
            <Dialog.Close asChild>
              <button type="button" className="button outline">
                Cancelar
              </button>
            </Dialog.Close>
            <button
              type="button"
              className="button primary"
              onClick={() => {
                setCurrency(draft);
                setOpen(false);
              }}
            >
              Usar esta moneda
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

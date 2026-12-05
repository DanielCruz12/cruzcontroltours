"use client";

import { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  closeQuote,
  selectQuoteOpen,
  selectQuoteService,
  setQuoteService,
  type QuoteService,
} from "@/lib/store/quoteSlice";
import QuoteToursForm from "./QuoteToursForm";
import QuoteTransportForm from "./QuoteTransportForm";
import TurnstileWidget from "./TurnstileWidget";
import { XIcon } from "./icons";

const LEAVE_MS = 250;

const SERVICES: { id: QuoteService; label: string }[] = [
  { id: "tours", label: "Tours" },
  { id: "transport", label: "Transporte y alquiler" },
];

/**
 * Sheet del cotizador: desde abajo en móvil, panel derecho en desktop.
 * Vive dentro de <Providers /> en el layout y se abre con `openQuote`.
 */
export default function QuoteSheet() {
  const dispatch = useAppDispatch();
  const open = useAppSelector(selectQuoteOpen);
  const service = useAppSelector(selectQuoteService);
  const [leaving, setLeaving] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (open) setLeaving(false);
  }, [open ]);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => dispatch(closeQuote()), LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, dispatch]);

  // Escape + foco atrapado + bloqueo de scroll (como LightboxDialog).
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLeaving(true);
        return;
      }
      if (event.key === "Tab") {
        const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable || focusable.length === 0) return;
        const items = [...focusable].filter(
          (element) => !element.hasAttribute("disabled"),
        );
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open ]);

  if (!open) return null;

  const activeIndex = SERVICES.findIndex((option) => option.id === service);
  const focusTab = (index: number) => {
    const next = (index + SERVICES.length) % SERVICES.length;
    dispatch(setQuoteService(SERVICES[next].id));
    tabRefs.current[next]?.focus();
  };

  return (
    <div
      className="fixed inset-0 z-[95]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cotizador-titulo"
    >
      <div
        aria-hidden="true"
        onClick={() => setLeaving(true)}
        className={`absolute inset-0 bg-charcoal/50 backdrop-blur-sm transition-opacity duration-300 motion-safe:animate-[fade-in_250ms_ease-out] ${
          leaving ? "opacity-0" : ""
        }`}
      />
      <div
        ref={panelRef}
        className={`absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-[28px] bg-white p-6 pb-8 shadow-2xl transition-transform duration-300 motion-safe:animate-[sheet-up_350ms_ease-out] motion-safe:sm:animate-[sheet-right_350ms_ease-out] sm:inset-x-auto sm:bottom-0 sm:right-0 sm:top-0 sm:h-full sm:max-h-none sm:w-[480px] sm:max-w-[94vw] sm:rounded-none sm:rounded-l-[28px] ${
          leaving ? "translate-y-full sm:translate-x-full sm:translate-y-0" : ""
        }`}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-neutral-200 sm:hidden"
        />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="pill-negro">Cotizador</p>
            <h2
              id="cotizador-titulo"
              className="mt-3 text-2xl font-light tracking-[-0.02em] text-neutral-900"
            >
              Cotiza tu servicio
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setLeaving(true)}
            aria-label="Cerrar cotizador"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-700 transition-colors hover:bg-neutral-200"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Tipo de servicio"
          className="mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-neutral-100 p-1"
        >
          {SERVICES.map((option, index) => {
            const selected = option.id === service;
            return (
              <button
                key={option.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => dispatch(setQuoteService(option.id))}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") {
                    event.preventDefault();
                    focusTab(index + 1);
                  } else if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    focusTab(index - 1);
                  }
                }}
                className={`rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  selected
                    ? "bg-white font-bold text-neutral-900 shadow-sm"
                    : "font-medium text-neutral-500 hover:text-neutral-800"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <TurnstileWidget />
        </div>

        <div className="mt-4" role="tabpanel" aria-label={SERVICES[activeIndex]?.label}>
          <div className={service === "tours" ? "" : "hidden"}>
            <QuoteToursForm />
          </div>
          <div className={service === "transport" ? "" : "hidden"}>
            <QuoteTransportForm />
          </div>
        </div>
      </div>
    </div>
  );
}

/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  clearPlannerError,
  closeAiPlanner,
  consumePendingPrompt,
  loadPlannerUsage,
  logoutPlanner,
  persistPlanner,
  selectAiPlanner,
  selectAiPlannerOpen,
  sendChatMessage,
  setPlannerView,
} from "@/lib/store/aiPlannerSlice";
import AiAuthGate from "./AiAuthGate";
import AiItineraryView from "./AiItineraryView";
import AiPlannerChat from "./AiPlannerChat";
import { XIcon } from "./icons";

function UsageBadge() {
  const { usage, usageLoaded } = useAppSelector(selectAiPlanner);
  if (!usageLoaded || !usage) {
    return (
      <span className="rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-400">
        Cargando cupo…
      </span>
    );
  }
  if (usage.authenticated && usage.fairUse) {
    return (
      <span
        className="rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white"
        title="Sesión iniciada: tu historial se conserva en tu cuenta"
      >
        Cuenta activa · {usage.fairUse.remaining} de {usage.fairUse.limit} hoy
      </span>
    );
  }
  const { remaining, limit } = usage.free;
  if (remaining <= 0) {
    return (
      <span className="rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white">
        Sin viajes gratuitos
      </span>
    );
  }
  return (
    <span className="rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-600">
      {remaining} de {limit} viajes gratuitos
    </span>
  );
}

/**
 * Modal del AI Travel Planner: se abre con "Crear mi viaje" del hero.
 * Vive dentro de <Providers /> junto al QuoteSheet (independientes).
 */
export default function AiPlannerModal() {
  const dispatch = useAppDispatch();
  const open = useAppSelector(selectAiPlannerOpen);
  const { view, pendingPrompt, itinerary, error, user, usageLoaded } =
    useAppSelector(selectAiPlanner);
  const full = useAppSelector(selectAiPlanner);

  // useState/useRef deben ir antes del retorno condicional.
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const promptSentRef = useRef<string | null>(null);

  // Carga el cupo al abrir.
  useEffect(() => {
    if (open && !usageLoaded) void dispatch(loadPlannerUsage());
  }, [open, usageLoaded, dispatch]);

  // El prompt del hero se envía una sola vez como primer mensaje.
  useEffect(() => {
    if (!open || !pendingPrompt || promptSentRef.current === pendingPrompt)
      return;
    promptSentRef.current = pendingPrompt;
    dispatch(consumePendingPrompt());
    void dispatch(
      sendChatMessage({
        id: `${Date.now().toString(36)}-hero`,
        // El backend acepta 300 caracteres por mensaje de usuario.
        content: pendingPrompt.slice(0, 300),
      }),
    );
  }, [open, pendingPrompt, dispatch]);

  useEffect(() => {
    if (!open) promptSentRef.current = null;
  }, [open ]);

  // Conserva conversación e itinerario en este navegador.
  useEffect(() => {
    if (!open) return;
    persistPlanner({
      messages: full.messages,
      collected: full.collected,
      readyForItinerary: full.readyForItinerary,
      itinerary: full.itinerary,
    });
  }, [
    open,
    full.messages,
    full.collected,
    full.readyForItinerary,
    full.itinerary,
  ]);

  // Refresca el cupo al cambiar la sesión.
  useEffect(() => {
    if (open) void dispatch(loadPlannerUsage());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, open]);

  // Escape + foco atrapado + bloqueo de scroll (como QuoteSheet).
  // Además se pausa Lenis: maneja el scroll por vía programática y el
  // overflow:hidden solo no lo frena (ver SmoothScroll).
  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new CustomEvent("cct:lenis-stop"));
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dispatch(closeAiPlanner());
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
      window.dispatchEvent(new CustomEvent("cct:lenis-start"));
    };
  }, [open, dispatch]);

  if (!open) return null;

  const wide = view === "itinerary";

  return (
    <div
      className="fixed inset-0 z-[96] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-planner-titulo"
    >
      <div
        aria-hidden="true"
        onClick={() => dispatch(closeAiPlanner())}
        className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm motion-safe:animate-[fade-in_250ms_ease-out]"
      />
      <div
        ref={panelRef}
        data-lenis-prevent
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl transition-[max-width] duration-300 motion-safe:animate-[sheet-up_350ms_ease-out] sm:rounded-[28px] ${
          wide ? "sm:max-w-4xl" : "sm:max-w-2xl"
        } h-[92dvh] sm:h-[82dvh] sm:min-h-[560px]`}
      >
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-5 pb-4 pt-5 sm:px-7">
          <div className="min-w-0">
            <p className="pill-negro">
              <span className="mr-1 inline-grid size-5 place-items-center rounded-full bg-neutral-900 align-middle">
                <img
                  src="/logocruztours.png"
                  alt=""
                  className="size-4 rounded-full object-cover"
                />
              </span>
              Creador de viajes con IA
            </p>
            <h2
              id="ai-planner-titulo"
              className="mt-2 truncate text-xl font-light tracking-[-0.02em] text-neutral-900 sm:text-2xl"
            >
              {view === "itinerary" && itinerary
                ? itinerary.destination
                : view === "auth"
                  ? "Continúa planeando"
                  : "Planea tu aventura"}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <UsageBadge />
              {user && (
                <button
                  type="button"
                  onClick={() => dispatch(logoutPlanner())}
                  className="text-xs font-medium text-neutral-400 underline-offset-2 hover:text-neutral-700 hover:underline"
                >
                  Cerrar sesión ({user.name})
                </button>
              )}
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => dispatch(closeAiPlanner())}
            aria-label="Cerrar planificador"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-700 transition-colors hover:bg-neutral-200"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        {/* Pestañas */}
        {view !== "auth" && (
          <div
            role="tablist"
            aria-label="Vistas del planificador"
            className="flex gap-1 border-b border-neutral-100 px-5 pt-2 sm:px-7"
          >
            {(
              [
                { id: "chat", label: "Chat" },
                {
                  id: "itinerary",
                  label: "Mi itinerario",
                  disabled: !itinerary,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={view === tab.id}
                disabled={"disabled" in tab && tab.disabled}
                onClick={() => dispatch(setPlannerView(tab.id))}
                className={`relative px-3 pb-3 pt-2 text-sm transition-colors ${
                  view === tab.id
                    ? "font-bold text-neutral-900 after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-neutral-900"
                    : "font-medium text-neutral-400 hover:text-neutral-700 disabled:cursor-not-allowed disabled:opacity-40"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mx-5 mt-3 flex items-start justify-between gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-900 sm:mx-7"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={() => dispatch(clearPlannerError())}
              aria-label="Descartar error"
              className="grid size-6 shrink-0 place-items-center rounded-full text-red-700 hover:bg-red-100"
            >
              <XIcon className="size-4" />
            </button>
          </div>
        )}

        {/* Contenido */}
        {view === "chat" && <AiPlannerChat />}
        {view === "itinerary" && <AiItineraryView />}
        {view === "auth" && <AiAuthGate />}
      </div>
    </div>
  );
}

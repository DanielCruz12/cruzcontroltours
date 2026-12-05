/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  REFINE_SUGGESTIONS,
  closeAiPlanner,
  refineItineraryThunk,
  selectAiPlanner,
  setPlannerView,
  startNewTrip,
} from "@/lib/store/aiPlannerSlice";
import { openQuote } from "@/lib/store/quoteSlice";
import { money } from "@/lib/quote-utils";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  SendIcon,
  UsersIcon,
} from "./icons";

/** Presentación del itinerario generado + refinamiento conversacional. */
export default function AiItineraryView() {
  const dispatch = useAppDispatch();
  const { itinerary, loading, collected, usage } =
    useAppSelector(selectAiPlanner);
  const [draft, setDraft] = useState("");
  // Cupo agotado: se bloquea seguir hablando con la IA (solo ver).
  const locked =
    !!usage && !usage.authenticated && usage.free.remaining <= 0;

  if (!itinerary) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-neutral-900">
          <img
            src="/logocruztours.png"
            alt="Cruz Control Tours"
            className="size-12 rounded-full object-cover"
          />
        </span>
        <p className="max-w-sm text-[15px] leading-relaxed text-neutral-500">
          Aún no hay un itinerario. Cuéntame en el chat qué viaje sueñas y lo
          creamos juntos.
        </p>
        <button
          type="button"
          onClick={() => dispatch(setPlannerView("chat"))}
          className="btn-negro mt-1"
        >
          Ir al chat
        </button>
      </div>
    );
  }

  const refining = loading === "refine";
  const people = itinerary.quotePrefill.people ?? collected.people ?? null;

  const sendRefine = (text: string) => {
    if (locked) {
      dispatch(setPlannerView("contact"));
      return;
    }
    const instruction = text.trim();
    if (!instruction || refining) return;
    setDraft("");
    void dispatch(refineItineraryThunk(instruction));
  };

  const requestQuote = () => {
    const prefill = itinerary.quotePrefill;
    dispatch(closeAiPlanner());
    dispatch(
      openQuote({
        service: "tours",
        prefill: {
          destination: prefill.destination,
          date: prefill.startDate ?? undefined,
          people: prefill.people ?? collected.people ?? undefined,
          days: prefill.days,
          notes:
            prefill.services.length > 0
              ? `Servicios sugeridos por el planificador IA: ${prefill.services.join(", ")}.`
              : undefined,
        },
      }),
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
        {/* Resumen del viaje */}
        <section aria-label="Resumen del viaje">
          <p className="pill-negro">Tu itinerario</p>
          <h3 className="mt-3 text-2xl font-light tracking-[-0.02em] text-neutral-900 sm:text-3xl">
            {itinerary.title}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">
            {itinerary.summary}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-2xl bg-neutral-100 px-3 py-2.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                <MapPinIcon className="size-3.5" /> Destino
              </dt>
              <dd className="mt-0.5 truncate text-sm font-bold text-neutral-900">
                {itinerary.destination}
              </dd>
            </div>
            <div className="rounded-2xl bg-neutral-100 px-3 py-2.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                <ClockIcon className="size-3.5" /> Duración
              </dt>
              <dd className="mt-0.5 text-sm font-bold text-neutral-900">
                {itinerary.durationDays}{" "}
                {itinerary.durationDays === 1 ? "día" : "días"}
              </dd>
            </div>
            <div className="rounded-2xl bg-neutral-100 px-3 py-2.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                <UsersIcon className="size-3.5" /> Personas
              </dt>
              <dd className="mt-0.5 text-sm font-bold text-neutral-900">
                {people ?? "A convenir"}
              </dd>
            </div>
            <div className="rounded-2xl bg-neutral-900 px-3 py-2.5 text-white">
              <dt className="text-xs font-medium text-white/70">
                Presupuesto est.
              </dt>
              <dd className="mt-0.5 text-sm font-bold">
                {money(Math.round(itinerary.estimatedBudgetUSD))} USD
              </dd>
            </div>
          </dl>
        </section>

        {/* CTA cotización */}
        <section
          aria-label="Solicitar cotización"
          className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-bold text-neutral-900">
                ¿Te gusta este plan?
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-neutral-500">
                Solicita tu cotización con los datos del itinerario ya listos.
              </p>
            </div>
            <button
              type="button"
              onClick={requestQuote}
              className="btn-negro shrink-0"
            >
              Solicitar cotización
              <ArrowRightIcon className="size-4" />
            </button>
          </div>
        </section>

        {/* Día por día */}
        <section aria-label="Itinerario día por día" className="space-y-3">
          {itinerary.days.map((day) => (
            <article
              key={day.day}
              className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
            >
              <header className="flex items-center gap-3 border-b border-neutral-100 bg-neutral-50 px-4 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-neutral-900 text-sm font-bold text-white">
                  {day.day}
                </span>
                <div className="min-w-0">
                  <h4 className="truncate text-[15px] font-bold text-neutral-900">
                    {day.title}
                  </h4>
                  {day.area && (
                    <p className="truncate text-xs text-neutral-500">
                      {day.area}
                    </p>
                  )}
                </div>
              </header>
              <ol className="space-y-3 px-4 py-4">
                {day.activities.map((activity, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="flex w-12 shrink-0 items-center gap-1 text-xs font-bold text-neutral-500">
                      <CalendarIcon className="size-3.5" />
                      {activity.time}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-neutral-900">
                        {activity.title}
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed text-neutral-600">
                        {activity.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </section>

        {/* Tours CCT */}
        {itinerary.recommendedTours.length > 0 && (
          <section aria-label="Tours recomendados de Cruz Control Tours">
            <h4 className="text-sm font-bold uppercase tracking-wide text-neutral-500">
              Tours de Cruz Control Tours
            </h4>
            <ul className="mt-2 space-y-2">
              {itinerary.recommendedTours.map((tour) => (
                <li
                  key={tour.tourId}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[15px] font-bold text-neutral-900">
                      <CheckIcon className="size-4 shrink-0 text-neutral-900" />
                      {tour.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                      {tour.reason}
                    </p>
                  </div>
                  <p className="shrink-0 rounded-full bg-neutral-100 px-3 py-1 text-sm font-bold text-neutral-900">
                    {money(Number(tour.priceUSD))} c/u
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Transporte + recomendaciones */}
        <section
          aria-label="Transporte y recomendaciones"
          className="grid gap-3 sm:grid-cols-2"
        >
          <div className="rounded-2xl bg-neutral-100 p-4">
            <h4 className="text-sm font-bold text-neutral-900">Transporte</h4>
            <p className="mt-1 text-sm leading-relaxed text-neutral-600">
              {itinerary.transportation}
            </p>
          </div>
          <div className="rounded-2xl bg-neutral-100 p-4">
            <h4 className="text-sm font-bold text-neutral-900">
              Recomendaciones
            </h4>
            <ul className="mt-1 space-y-1.5">
              {itinerary.tips.map((tip, index) => (
                <li
                  key={index}
                  className="text-sm leading-relaxed text-neutral-600"
                >
                  • {tip}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Acciones secundarias */}
        <div className="flex flex-wrap gap-2 pb-1">
          <button
            type="button"
            onClick={() => dispatch(setPlannerView("chat"))}
            className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-900"
          >
            Seguir en el chat
          </button>
          <button
            type="button"
            onClick={() => dispatch(startNewTrip())}
            className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-900"
          >
            Planificar otro viaje
          </button>
        </div>
      </div>

      {/* Refinamiento conversacional */}
      {locked ? (
        <div className="border-t border-neutral-100 p-3 sm:p-4">
          <div className="rounded-2xl bg-neutral-900 p-4 text-white">
            <p className="text-sm font-medium leading-relaxed">
              Alcanzaste el máximo de {usage?.free.limit ?? 2} itinerarios
              gratuitos. Déjanos tus datos y te contactaremos.
            </p>
            <button
              type="button"
              onClick={() => dispatch(setPlannerView("contact"))}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-neutral-900 transition-colors hover:bg-neutral-100 sm:w-auto"
            >
              Dejar mis datos
            </button>
          </div>
        </div>
      ) : (
      <div className="border-t border-neutral-100 p-3 sm:p-4">
        <div className="mb-2 flex gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
          {REFINE_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={refining}
              onClick={() => sendRefine(suggestion)}
              className="shrink-0 rounded-full bg-neutral-100 px-3 py-1.5 text-[13px] font-medium text-neutral-700 transition-colors hover:bg-neutral-200 disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            sendRefine(draft);
          }}
        >
          <div className="flex items-end gap-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-2 pl-4 transition-colors focus-within:border-neutral-200 focus-within:bg-white">
            <label htmlFor="ai-planner-refine" className="sr-only">
              Modificar el itinerario
            </label>
            <input
              id="ai-planner-refine"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={
                refining ? "Actualizando tu itinerario…" : "Pide un cambio: agrega un día, ajusta el presupuesto…"
              }
              maxLength={1000}
              disabled={refining}
              className="w-full bg-transparent text-[15px] text-neutral-900 outline-none placeholder:text-neutral-400 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={refining || !draft.trim()}
              aria-label="Aplicar cambio"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-neutral-900 text-white transition-colors hover:bg-neutral-700 disabled:opacity-40"
            >
              <SendIcon className="size-4" />
            </button>
          </div>
        </form>
      </div>
      )}
    </div>
  );
}

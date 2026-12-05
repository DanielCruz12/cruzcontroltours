/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  PLANNER_SUGGESTIONS,
  generateItineraryThunk,
  selectAiPlanner,
  sendChatMessage,
  setPlannerView,
} from "@/lib/store/aiPlannerSlice";
import { SendIcon } from "./icons";
import TurnstileWidget from "./TurnstileWidget";

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Vista de conversación del planificador IA. */
export default function AiPlannerChat() {
  const dispatch = useAppDispatch();
  const { messages, readyForItinerary, usage, loading } =
    useAppSelector(selectAiPlanner);
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const busy = loading === "chat" || loading === "generate";
  const remaining = usage?.authenticated
    ? (usage.fairUse?.remaining ?? 0)
    : (usage?.free.remaining ?? 0);
  // Cupo agotado: se bloquea seguir hablando con la IA (solo ver).
  const locked =
    !!usage && !usage.authenticated && usage.free.remaining <= 0;
  const showSuggestions = messages.length <= 1 && !locked;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, loading]);

  const send = (text: string) => {
    if (locked) {
      dispatch(setPlannerView("contact"));
      return;
    }
    const content = text.trim();
    if (!content || busy) return;
    setDraft("");
    void dispatch(sendChatMessage({ id: newId(), content }));
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-7">
        {messages.map((message) =>
          message.role === "assistant" ? (
            <div key={message.id} className="flex items-start gap-2.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-900">
                <img
                  src="/logocruztours.png"
                  alt="Cruz Control Tours"
                  className="size-8 rounded-full object-cover"
                />
              </span>
              <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tl-md bg-neutral-100 px-4 py-3 text-[15px] leading-relaxed text-neutral-800">
                {message.content}
              </p>
            </div>
          ) : (
            <div key={message.id} className="flex justify-end">
              <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-neutral-900 px-4 py-3 text-[15px] leading-relaxed text-white">
                {message.content}
              </p>
            </div>
          ),
        )}

        {loading === "chat" && (
          <div className="flex items-start gap-2.5" aria-live="polite">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-900">
              <img
                src="/logocruztours.png"
                alt="Cruz Control Tours"
                className="size-8 rounded-full object-cover"
              />
            </span>
            <span className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-neutral-100 px-4 py-4">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="size-2 animate-bounce rounded-full bg-neutral-400"
                  style={{ animationDelay: `${dot * 150}ms` }}
                />
              ))}
            </span>
          </div>
        )}

        {showSuggestions && (
          <div className="flex flex-wrap gap-2 pt-1">
            {PLANNER_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={busy}
                onClick={() => send(suggestion)}
                className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm text-neutral-700 shadow-sm transition-colors hover:border-neutral-900 hover:text-neutral-900 disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {readyForItinerary && (
          <div className="rounded-2xl border border-neutral-900/10 bg-neutral-900 p-5 text-white">
            {remaining > 0 ? (
              <>
                <p className="text-[15px] font-medium leading-relaxed">
                  ¡Ya tengo lo necesario para tu viaje! ¿Genero tu itinerario
                  personalizado?
                </p>
                <TurnstileWidget />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => dispatch(generateItineraryThunk())}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-neutral-900 transition-colors hover:bg-neutral-100 disabled:opacity-60 sm:w-auto"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-neutral-900">
                    <img
                      src="/logocruztours.png"
                      alt=""
                      className="size-5 rounded-full object-cover"
                    />
                  </span>
                  {loading === "generate"
                    ? "Creando tu itinerario…"
                    : "Generar mi itinerario"}
                </button>
              </>
            ) : (
              <>
                <p className="text-[15px] font-medium leading-relaxed">
                  ¡Ya has utilizado tus viajes gratuitos! Déjanos tus datos
                  y te contactaremos para seguir planificando.
                </p>
                <button
                  type="button"
                  onClick={() => dispatch(setPlannerView("contact"))}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-neutral-900 transition-colors hover:bg-neutral-100 sm:w-auto"
                >
                  Dejar mis datos
                </button>
              </>
            )}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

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
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(draft);
          }}
          className="border-t border-neutral-100 p-3 sm:p-4"
        >
          <div className="flex items-end gap-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-2 pl-4 transition-colors focus-within:border-neutral-200 focus-within:bg-white">
            <label htmlFor="ai-planner-input" className="sr-only">
              Describe el viaje que quieres
            </label>
            <textarea
              id="ai-planner-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send(draft);
                }
              }}
              rows={1}
              placeholder="Cuéntame qué tipo de aventura buscas…"
              maxLength={300}
              className="ai-chat-input max-h-28 w-full resize-none bg-transparent text-[15px] leading-relaxed text-neutral-900 outline-none placeholder:text-neutral-400"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              aria-label="Enviar mensaje"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-neutral-900 text-white transition-colors hover:bg-neutral-700 disabled:opacity-40"
            >
              <SendIcon className="size-4" />
            </button>
          </div>
        </form>
      )}
      <p className="px-4 pb-3 text-center text-xs leading-relaxed text-neutral-400">
        Al usar este chat aceptas que guardemos y revisemos la conversación.{" "}
        <a
          href="/privacidad"
          className="font-medium underline underline-offset-2 hover:text-neutral-600"
        >
          Ver política
        </a>
      </p>
    </div>
  );
}

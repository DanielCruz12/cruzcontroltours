/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, type FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  loadPlannerUsage,
  loginThunk,
  registerThunk,
  selectAiPlanner,
  setPlannerView,
} from "@/lib/store/aiPlannerSlice";
import { quoteInputClasses } from "./QuoteFields";

type Mode = "register" | "login";

/** Puerta de registro al agotar los viajes gratuitos (no pierde la charla). */
export default function AiAuthGate() {
  const dispatch = useAppDispatch();
  const { loading, itinerary, usage } = useAppSelector(selectAiPlanner);
  const freeLimit = usage?.free.limit ?? 2;
  const [mode, setMode] = useState<Mode>("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const busy = loading === "auth";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const action =
      mode === "register"
        ? await dispatch(registerThunk({ name: name.trim(), email: email.trim(), password }))
        : await dispatch(loginThunk({ email: email.trim(), password }));
    // Al autenticarse se enlaza la sesión anónima en el servidor y se
    // refresca el cupo; la conversación e itinerario se conservan.
    if (
      registerThunk.fulfilled.match(action) ||
      loginThunk.fulfilled.match(action)
    ) {
      void dispatch(loadPlannerUsage());
    }
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8">
      <div className="mx-auto max-w-md text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-neutral-900">
          <img
            src="/logocruztours.png"
            alt="Cruz Control Tours"
            className="size-12 rounded-full object-cover"
          />
        </span>
        <h3 className="mt-4 text-2xl font-light tracking-[-0.02em] text-neutral-900">
          ¡Ya has utilizado tus {freeLimit} viajes gratuitos!
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">
          Crea una cuenta gratuita en Cruz Control Tours para continuar
          planificando tus próximas aventuras en El Salvador.
        </p>
        <p className="mt-1 text-sm text-neutral-400">
          Tus itinerarios y preferencias estarán disponibles cuando vuelvas.
        </p>

        <div
          role="tablist"
          aria-label="Crear cuenta o iniciar sesión"
          className="mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-neutral-100 p-1"
        >
          {(
            [
              { id: "register", label: "Crear cuenta" },
              { id: "login", label: "Iniciar sesión" },
            ] as { id: Mode; label: string }[]
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={mode === option.id}
              onClick={() => setMode(option.id)}
              className={`rounded-xl px-3 py-2.5 text-sm transition-colors ${
                mode === option.id
                  ? "bg-white font-bold text-neutral-900 shadow-sm"
                  : "font-medium text-neutral-500 hover:text-neutral-800"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-left">
          {mode === "register" && (
            <div>
              <label
                htmlFor="ai-auth-name"
                className="mb-1 block text-sm font-medium text-neutral-700"
              >
                Nombre
              </label>
              <input
                id="ai-auth-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Tu nombre"
                required
                minLength={2}
                maxLength={120}
                autoComplete="name"
                className={quoteInputClasses}
              />
            </div>
          )}
          <div>
            <label
              htmlFor="ai-auth-email"
              className="mb-1 block text-sm font-medium text-neutral-700"
            >
              Correo
            </label>
            <input
              id="ai-auth-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tucorreo@ejemplo.com"
              required
              maxLength={255}
              autoComplete="email"
              className={quoteInputClasses}
            />
          </div>
          <div>
            <label
              htmlFor="ai-auth-password"
              className="mb-1 block text-sm font-medium text-neutral-700"
            >
              Contraseña
            </label>
            <input
              id="ai-auth-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={mode === "register" ? "Mínimo 8 caracteres" : "Tu contraseña"}
              required
              minLength={mode === "register" ? 8 : 1}
              maxLength={100}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              className={quoteInputClasses}
            />
          </div>
          <button type="submit" disabled={busy} className="btn-negro w-full">
            {busy
              ? "Un momento…"
              : mode === "register"
                ? "Crear cuenta"
                : "Iniciar sesión"}
          </button>
        </form>

        <button
          type="button"
          onClick={() =>
            dispatch(setPlannerView(itinerary ? "itinerary" : "chat"))
          }
          className="mt-3 text-sm font-medium text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline"
        >
          Volver a mi conversación
        </button>
      </div>
    </div>
  );
}

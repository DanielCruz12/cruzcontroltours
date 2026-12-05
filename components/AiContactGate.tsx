/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, type FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { selectAiPlanner, setPlannerView } from "@/lib/store/aiPlannerSlice";
import { submitPlannerContact } from "@/lib/api/ai-planner";
import { toErrorMessage } from "@/lib/api/client";
import { getTurnstileToken, isTurnstileConfigured } from "@/lib/turnstile";
import { quoteInputClasses } from "./QuoteFields";
import TurnstileWidget from "./TurnstileWidget";
import { CheckIcon } from "./icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Puerta de contacto al agotar los viajes gratuitos (no pierde la charla). */
export default function AiContactGate() {
  const dispatch = useAppDispatch();
  const { itinerary, usage } = useAppSelector(selectAiPlanner);
  const freeLimit = usage?.free.limit ?? 2;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldError(null);
    setSubmitError(null);
    if (name.trim().length < 2) {
      setFieldError("Escribe tu nombre.");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setFieldError("Revisa el formato del correo.");
      return;
    }
    if (phone.trim().length < 7) {
      setFieldError("Déjanos un teléfono o WhatsApp válido.");
      return;
    }
    setBusy(true);
    try {
      let turnstileToken: string | undefined;
      if (isTurnstileConfigured()) {
        const token = await getTurnstileToken();
        if (!token) {
          setSubmitError("Verificación fallida, inténtalo de nuevo.");
          return;
        }
        turnstileToken = token;
      }
      await submitPlannerContact({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim() || undefined,
        ...(turnstileToken ? { turnstileToken } : {}),
      });
      setSent(true);
    } catch (error) {
      setSubmitError(toErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const backLabel = "Volver a mi conversación";
  const goBack = () =>
    dispatch(setPlannerView(itinerary ? "itinerary" : "chat"));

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
        {sent ? (
          <>
            <span className="mx-auto mt-4 grid size-12 place-items-center rounded-full bg-neutral-900 text-white">
              <CheckIcon className="size-6" />
            </span>
            <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">
              ¡Gracias, {name.trim().split(" ")[0]}! Guardamos tus datos y muy
              pronto te contactaremos para seguir planificando tu viaje.
            </p>
            <button
              type="button"
              onClick={goBack}
              className="btn-negro mt-5 w-full"
            >
              {backLabel}
            </button>
          </>
        ) : (
          <>
            <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">
              Déjanos tus datos y un asesor de Cruz Control Tours te
              contactará para continuar con tu viaje en El Salvador.
            </p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-left">
              <div>
                <label
                  htmlFor="ai-contact-name"
                  className="mb-1 block text-sm font-medium text-neutral-700"
                >
                  Nombre
                </label>
                <input
                  id="ai-contact-name"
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
              <div>
                <label
                  htmlFor="ai-contact-email"
                  className="mb-1 block text-sm font-medium text-neutral-700"
                >
                  Correo
                </label>
                <input
                  id="ai-contact-email"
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
                  htmlFor="ai-contact-phone"
                  className="mb-1 block text-sm font-medium text-neutral-700"
                >
                  Teléfono / WhatsApp
                </label>
                <input
                  id="ai-contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+503 0000 0000"
                  required
                  minLength={7}
                  maxLength={50}
                  autoComplete="tel"
                  className={quoteInputClasses}
                />
              </div>
              <div>
                <label
                  htmlFor="ai-contact-message"
                  className="mb-1 block text-sm font-medium text-neutral-700"
                >
                  Mensaje <span className="font-normal text-neutral-400">(opcional)</span>
                </label>
                <textarea
                  id="ai-contact-message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Cuéntanos qué viaje tienes en mente…"
                  rows={3}
                  maxLength={2000}
                  className={`${quoteInputClasses} resize-y`}
                />
              </div>
              <TurnstileWidget />
              {fieldError && (
                <p role="alert" className="text-sm font-semibold text-red-700">
                  {fieldError}
                </p>
              )}
              {submitError && (
                <p role="alert" className="text-sm font-semibold text-red-700">
                  {submitError}
                </p>
              )}
              <button type="submit" disabled={busy} className="btn-negro w-full">
                {busy ? "Enviando…" : "Enviar mis datos"}
              </button>
            </form>
            <button
              type="button"
              onClick={goBack}
              className="mt-3 text-sm font-medium text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline"
            >
              {backLabel}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

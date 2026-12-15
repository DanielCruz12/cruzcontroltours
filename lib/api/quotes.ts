// Endpoints de quotes (tabla `quotes`): el cotizador guarda cada
// cotización al pulsar "Cotizar" y el panel las lista.
// Backend: POST/GET /quotes, GET/DELETE /quotes/:id

import { apiFetch } from "./client";

export type Quote = {
  id: string;
  service: "tours" | "transport";
  nombre: string;
  telefono: string;
  detail: string;
  estimate: string;
  payload: Record<string, unknown>;
  createdAt: string;
};

export type NewQuoteInput = {
  service: "tours" | "transport";
  nombre: string;
  telefono: string;
  detail: string;
  estimate: string;
  payload: Record<string, unknown>;
  turnstileToken?: string;
};

export function createQuote(input: NewQuoteInput): Promise<Quote> {
  return apiFetch<Quote>("/quotes", { method: "POST", body: input });
}

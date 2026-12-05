// Cliente del AI Travel Planner ("Crear mi viaje").
//
// Todas las llamadas llevan `credentials: "include"` para la cookie HttpOnly
// de sesión anónima. Sin cuentas: al agotar el cupo se pide contacto.

import { apiFetch } from "./client";

const CONSENT_KEY = "cookie-consent";

/** true solo si el visitante aceptó el banner de cookies. */
export function hasCookieConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

export type PlannerMessage = {
  role: "user" | "assistant";
  content: string;
};

export type Collected = {
  destination?: string | null;
  startDate?: string | null;
  days?: number | null;
  people?: number | null;
  budgetUSD?: number | null;
  activities?: string[] | null;
  needsTransport?: boolean | null;
  notes?: string | null;
};

export type UsageState = {
  authenticated: boolean;
  free: { limit: number; used: number; remaining: number };
  fairUse: { limit: number; used: number; remaining: number } | null;
};

export type ChatResult = {
  offTopic: boolean;
  reply: string;
  collected: Collected;
  readyForItinerary: boolean;
  usage: UsageState;
};

export type ItineraryActivity = {
  time: string;
  title: string;
  description: string;
};

export type ItineraryDay = {
  day: number;
  title: string;
  area?: string | null;
  activities: ItineraryActivity[];
};

export type RecommendedTour = {
  tourId: string;
  title: string;
  priceUSD: string;
  reason: string;
};

export type QuotePrefill = {
  destination: string;
  startDate?: string | null;
  days: number;
  people?: number | null;
  services: string[];
  notes?: string | null;
};

export type Itinerary = {
  title: string;
  summary: string;
  destination: string;
  durationDays: number;
  estimatedBudgetUSD: number;
  days: ItineraryDay[];
  recommendedTours: RecommendedTour[];
  transportation: string;
  tips: string[];
  quotePrefill: QuotePrefill;
};

export type GenerateResult =
  | { offTopic: false; itinerary: Itinerary; usage: UsageState }
  | { offTopic: true; reply: string };

export type RefineResult =
  | { offTopic: false; itinerary: Itinerary; usage: UsageState }
  | { offTopic: true; reply: string };

export type PlannerContactInput = {
  name: string;
  email: string;
  phone: string;
  message?: string;
  turnstileToken?: string;
};

export type PlannerContactResult = { saved: boolean; existing: boolean };

const PLANNER_INIT = { credentials: "include" } as const;

export function fetchPlannerUsage(): Promise<UsageState> {
  return apiFetch<UsageState>("/ai/travel-planner/usage", PLANNER_INIT);
}

export function sendPlannerChat(messages: PlannerMessage[]): Promise<ChatResult> {
  return apiFetch<ChatResult>("/ai/travel-planner/chat", {
    ...PLANNER_INIT,
    method: "POST",
    // Sin consentimiento el chat funciona igual pero el servidor no guarda
    // el historial de la conversación.
    body: { messages: messages.slice(-20), consent: hasCookieConsent() },
  });
}

export function generateItinerary(
  messages: PlannerMessage[],
  preferences?: Collected,
  turnstileToken?: string | null,
): Promise<GenerateResult> {
  return apiFetch<GenerateResult>("/ai/travel-planner/generate", {
    ...PLANNER_INIT,
    method: "POST",
    body: {
      messages: messages.slice(-20),
      preferences,
      ...(turnstileToken ? { turnstileToken } : {}),
    },
  });
}

export function refineItinerary(
  itinerary: Itinerary,
  instruction: string,
  messages: PlannerMessage[] = [],
): Promise<RefineResult> {
  return apiFetch<RefineResult>("/ai/travel-planner/refine", {
    ...PLANNER_INIT,
    method: "POST",
    body: { itinerary, instruction, messages: messages.slice(-10) },
  });
}

export function submitPlannerContact(
  input: PlannerContactInput,
): Promise<PlannerContactResult> {
  return apiFetch<PlannerContactResult>("/ai/travel-planner/contact", {
    ...PLANNER_INIT,
    method: "POST",
    body: input,
  });
}

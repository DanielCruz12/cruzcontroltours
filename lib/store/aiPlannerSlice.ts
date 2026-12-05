// Estado del AI Travel Planner ("Crear mi viaje").
//
// La conversación y el itinerario se conservan en localStorage para que el
// visitante no pierda su planificación (incluido al registrarse). El cupo
// de uso vive en el backend: la UI solo lo muestra.

import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  fetchPlannerUsage,
  generateItinerary,
  getAuthToken,
  loginTraveler,
  refineItinerary,
  registerTraveler,
  sendPlannerChat,
  setAuthToken,
  type AuthUser,
  type Collected,
  type Itinerary,
  type UsageState,
} from "@/lib/api/ai-planner";
import { ApiError, toErrorMessage } from "@/lib/api/client";
import { getTurnstileToken, isTurnstileConfigured } from "@/lib/turnstile";

export const PLANNER_GREETING =
  "¡Hola! Soy tu asistente de viajes de Cruz Control Tours. Cuéntame qué tipo de aventura estás buscando y te ayudaré a organizar una experiencia inolvidable en El Salvador.";

export const PLANNER_SUGGESTIONS = [
  "Quiero conocer los mejores destinos de El Salvador.",
  "Organiza un fin de semana en El Tunco.",
  "Quiero conocer volcanes y cascadas.",
  "Busco un viaje familiar.",
  "Quiero una experiencia de aventura.",
];

export const REFINE_SUGGESTIONS = [
  "Agrega un día más",
  "Reduce el presupuesto",
  "Más actividades de aventura",
  "Propón tours alternativos",
];

export type PlannerChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export type PlannerView = "chat" | "itinerary" | "auth";
export type PlannerLoading = "idle" | "chat" | "generate" | "refine" | "auth";

export type AiPlannerState = {
  open: boolean;
  view: PlannerView;
  /** Prompt que llega del hero: el modal lo envía una sola vez. */
  pendingPrompt: string | null;
  messages: PlannerChatMessage[];
  collected: Collected;
  readyForItinerary: boolean;
  itinerary: Itinerary | null;
  usage: UsageState | null;
  usageLoaded: boolean;
  loading: PlannerLoading;
  error: string | null;
  user: AuthUser | null;
};

const STORAGE_KEY = "cct_ai_planner";
const USER_KEY = "cct_auth_user";

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createPlannerMessage(
  role: "user" | "assistant",
  content: string,
): PlannerChatMessage {
  return { id: newId(), role, content };
}

type PersistedPlanner = {
  messages: PlannerChatMessage[];
  collected: Collected;
  readyForItinerary: boolean;
  itinerary: Itinerary | null;
};

function loadPersisted(): PersistedPlanner | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedPlanner;
    if (!Array.isArray(parsed.messages)) return null;
    return {
      messages: parsed.messages.slice(-60),
      collected: parsed.collected ?? {},
      readyForItinerary: !!parsed.readyForItinerary,
      itinerary: parsed.itinerary ?? null,
    };
  } catch {
    return null;
  }
}

function loadUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  if (!getAuthToken()) return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

/** Llamar desde el modal cuando cambian mensajes/itinerario. */
export function persistPlanner(state: {
  messages: PlannerChatMessage[];
  collected: Collected;
  readyForItinerary: boolean;
  itinerary: Itinerary | null;
}) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        messages: state.messages.slice(-60),
        collected: state.collected,
        readyForItinerary: state.readyForItinerary,
        itinerary: state.itinerary,
      } satisfies PersistedPlanner),
    );
  } catch {
    // localStorage lleno o bloqueado: la sesión en memoria sigue valiendo.
  }
}

export function clearPersistedPlanner() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}

function buildInitialState(): AiPlannerState {
  const persisted = loadPersisted();
  return {
    open: false,
    view: "chat",
    pendingPrompt: null,
    messages: persisted?.messages ?? [],
    collected: persisted?.collected ?? {},
    readyForItinerary: persisted?.readyForItinerary ?? false,
    itinerary: persisted?.itinerary ?? null,
    usage: null,
    usageLoaded: false,
    loading: "idle",
    error: null,
    user: loadUser(),
  };
}

function toPlannerMessages(messages: PlannerChatMessage[]) {
  return messages.map(({ role, content }) => ({
    role,
    // Sesiones viejas pueden traer mensajes largos: el backend acepta 300.
    content: role === "user" ? content.slice(0, 300) : content,
  }));
}

function isLimitError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.code === "FREE_LIMIT_REACHED" ||
      error.code === "FAIR_USE_LIMIT_REACHED")
  );
}

export const loadPlannerUsage = createAsyncThunk(
  "aiPlanner/loadUsage",
  async () => fetchPlannerUsage(),
);

export const sendChatMessage = createAsyncThunk(
  "aiPlanner/sendChat",
  async (
    input: { id: string; content: string },
    { getState, rejectWithValue },
  ) => {
    const state = (getState() as { aiPlanner: AiPlannerState }).aiPlanner;
    // El reducer `pending` ya agregó el mensaje optimista antes de que esto
    // corra: no volver a agregarlo (duplicaba el último mensaje de usuario).
    const base = toPlannerMessages(state.messages);
    const last = base[base.length - 1];
    const history =
      last && last.role === "user" && last.content === input.content
        ? base
        : [...base, { role: "user" as const, content: input.content }];
    try {
      return await sendPlannerChat(history);
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const generateItineraryThunk = createAsyncThunk(
  "aiPlanner/generate",
  async (_, { getState, rejectWithValue }) => {
    const state = (getState() as { aiPlanner: AiPlannerState }).aiPlanner;
    // Con Turnstile configurado el token es obligatorio: sin él no se envía.
    let turnstileToken: string | null = null;
    if (isTurnstileConfigured()) {
      turnstileToken = await getTurnstileToken();
      if (!turnstileToken) {
        return rejectWithValue({
          limit: false,
          message: "Verificación fallida, inténtalo de nuevo.",
        });
      }
    }
    try {
      return await generateItinerary(
        toPlannerMessages(state.messages),
        state.collected,
        turnstileToken,
      );
    } catch (error) {
      if (isLimitError(error)) {
        const usage = await fetchPlannerUsage().catch(() => null);
        return rejectWithValue({
          limit: true,
          message: toErrorMessage(error),
          usage,
        });
      }
      return rejectWithValue({ limit: false, message: toErrorMessage(error) });
    }
  },
);

export const refineItineraryThunk = createAsyncThunk(
  "aiPlanner/refine",
  async (instruction: string, { getState, rejectWithValue }) => {
    const state = (getState() as { aiPlanner: AiPlannerState }).aiPlanner;
    if (!state.itinerary) {
      return rejectWithValue({ limit: false, message: "No hay itinerario que modificar." });
    }
    try {
      return await refineItinerary(
        state.itinerary,
        instruction,
        toPlannerMessages(state.messages),
      );
    } catch (error) {
      if (isLimitError(error)) {
        const usage = await fetchPlannerUsage().catch(() => null);
        return rejectWithValue({
          limit: true,
          message: toErrorMessage(error),
          usage,
        });
      }
      return rejectWithValue({ limit: false, message: toErrorMessage(error) });
    }
  },
);

export const loginThunk = createAsyncThunk(
  "aiPlanner/login",
  async (
    input: { email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      return await loginTraveler(input);
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const registerThunk = createAsyncThunk(
  "aiPlanner/register",
  async (
    input: { name: string; email: string; password: string },
    { rejectWithValue },
  ) => {
    try {
      return await registerTraveler(input);
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

const aiPlannerSlice = createSlice({
  name: "aiPlanner",
  initialState: buildInitialState(),
  reducers: {
    openAiPlanner(state, action: PayloadAction<string | undefined>) {
      state.open = true;
      state.error = null;
      if (state.messages.length === 0) {
        state.messages.push(
          createPlannerMessage("assistant", PLANNER_GREETING),
        );
      }
      const prompt = action.payload?.trim();
      if (prompt) state.pendingPrompt = prompt;
    },
    closeAiPlanner(state) {
      state.open = false;
      state.pendingPrompt = null;
      state.error = null;
    },
    setPlannerView(state, action: PayloadAction<PlannerView>) {
      state.view = action.payload;
      state.error = null;
    },
    consumePendingPrompt(state) {
      state.pendingPrompt = null;
    },
    clearPlannerError(state) {
      state.error = null;
    },
    startNewTrip(state) {
      state.messages = [createPlannerMessage("assistant", PLANNER_GREETING)];
      state.collected = {};
      state.readyForItinerary = false;
      state.itinerary = null;
      state.view = "chat";
      state.error = null;
      clearPersistedPlanner();
    },
    logoutPlanner(state) {
      setAuthToken(null);
      try {
        window.localStorage.removeItem(USER_KEY);
      } catch {
        // noop
      }
      state.user = null;
      state.usage = null;
      state.usageLoaded = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPlannerUsage.fulfilled, (state, action) => {
        state.usage = action.payload;
        state.usageLoaded = true;
      })
      .addCase(loadPlannerUsage.rejected, (state) => {
        state.usageLoaded = true;
      })
      // ── Chat ──
      .addCase(sendChatMessage.pending, (state, action) => {
        state.loading = "chat";
        state.error = null;
        state.messages.push({
          id: action.meta.arg.id,
          role: "user",
          content: action.meta.arg.content,
        });
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = "idle";
        state.messages.push(
          createPlannerMessage("assistant", action.payload.reply),
        );
        state.collected = { ...state.collected, ...action.payload.collected };
        state.readyForItinerary = action.payload.readyForItinerary;
        state.usage = action.payload.usage;
        state.usageLoaded = true;
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = "idle";
        state.messages = state.messages.filter(
          (message) => message.id !== action.meta.arg.id,
        );
        state.error = (action.payload as string) ?? "No se pudo enviar el mensaje.";
      })
      // ── Generación ──
      .addCase(generateItineraryThunk.pending, (state) => {
        state.loading = "generate";
        state.error = null;
      })
      .addCase(generateItineraryThunk.fulfilled, (state, action) => {
        state.loading = "idle";
        const result = action.payload;
        if (result.offTopic) {
          state.messages.push(
            createPlannerMessage("assistant", result.reply),
          );
          return;
        }
        state.itinerary = result.itinerary;
        state.usage = result.usage;
        state.usageLoaded = true;
        state.view = "itinerary";
      })
      .addCase(generateItineraryThunk.rejected, (state, action) => {
        state.loading = "idle";
        const payload = action.payload as {
          limit: boolean;
          message: string;
          usage?: UsageState | null;
        } | null;
        state.error = payload?.message ?? "No se pudo generar el itinerario.";
        if (payload?.usage) {
          state.usage = payload.usage;
          state.usageLoaded = true;
        }
        // Sin cupo: conservar la conversación y mostrar el registro.
        if (payload?.limit) state.view = "auth";
      })
      // ── Refinamiento ──
      .addCase(refineItineraryThunk.pending, (state) => {
        state.loading = "refine";
        state.error = null;
      })
      .addCase(refineItineraryThunk.fulfilled, (state, action) => {
        state.loading = "idle";
        const result = action.payload;
        if (result.offTopic) {
          state.messages.push(
            createPlannerMessage("assistant", result.reply),
          );
          return;
        }
        state.itinerary = result.itinerary;
        state.usage = result.usage;
        state.usageLoaded = true;
      })
      .addCase(refineItineraryThunk.rejected, (state, action) => {
        state.loading = "idle";
        const payload = action.payload as {
          limit: boolean;
          message: string;
          usage?: UsageState | null;
        } | null;
        state.error = payload?.message ?? "No se pudo actualizar el itinerario.";
        if (payload?.usage) {
          state.usage = payload.usage;
          state.usageLoaded = true;
        }
        if (payload?.limit) state.view = "auth";
      })
      // ── Auth (misma sesión JWT del sistema; no pierde la conversación) ──
      .addCase(loginThunk.pending, (state) => {
        state.loading = "auth";
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = "idle";
        state.user = action.payload.user;
        setAuthToken(action.payload.token);
        try {
          window.localStorage.setItem(USER_KEY, JSON.stringify(action.payload.user));
        } catch {
          // noop
        }
        state.view = state.itinerary ? "itinerary" : "chat";
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = "idle";
        state.error = (action.payload as string) ?? "No se pudo iniciar sesión.";
      })
      .addCase(registerThunk.pending, (state) => {
        state.loading = "auth";
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.loading = "idle";
        state.user = action.payload.user;
        setAuthToken(action.payload.token);
        try {
          window.localStorage.setItem(USER_KEY, JSON.stringify(action.payload.user));
        } catch {
          // noop
        }
        state.view = state.itinerary ? "itinerary" : "chat";
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.loading = "idle";
        state.error = (action.payload as string) ?? "No se pudo crear la cuenta.";
      });
  },
});

export const {
  openAiPlanner,
  closeAiPlanner,
  setPlannerView,
  consumePendingPrompt,
  clearPlannerError,
  startNewTrip,
  logoutPlanner,
} = aiPlannerSlice.actions;

export default aiPlannerSlice.reducer;

export const selectAiPlannerOpen = (state: { aiPlanner: AiPlannerState }) =>
  state.aiPlanner.open;
export const selectAiPlanner = (state: { aiPlanner: AiPlannerState }) =>
  state.aiPlanner;

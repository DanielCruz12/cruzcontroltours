// Slice de UI del cotizador: abre el sheet desde cualquier parte del
// sitio, opcionalmente con un servicio preseleccionado y/o datos
// precargados desde el AI Travel Planner.
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type QuoteService = "tours" | "transport";

/** Datos opcionales para precargar el formulario del cotizador. */
export type QuotePrefill = {
  destination?: string;
  /** Fecha ISO (YYYY-MM-DD). */
  date?: string;
  people?: number;
  days?: number;
  notes?: string;
};

export type QuoteUiState = {
  open: boolean;
  service: QuoteService;
  prefill: QuotePrefill | null;
};

const initialState: QuoteUiState = {
  open: false,
  service: "tours",
  prefill: null,
};

type OpenQuotePayload =
  | QuoteService
  | { service?: QuoteService; prefill?: QuotePrefill }
  | undefined;

const quoteSlice = createSlice({
  name: "quote",
  initialState,
  reducers: {
    openQuote(state, action: PayloadAction<OpenQuotePayload>) {
      state.open = true;
      const payload = action.payload;
      if (typeof payload === "string") {
        state.service = payload;
        state.prefill = null;
      } else if (payload) {
        if (payload.service) state.service = payload.service;
        state.prefill = payload.prefill ?? null;
      } else {
        state.prefill = null;
      }
    },
    closeQuote(state) {
      state.open = false;
      state.prefill = null;
    },
    setQuoteService(state, action: PayloadAction<QuoteService>) {
      state.service = action.payload;
    },
  },
});

export const { openQuote, closeQuote, setQuoteService } = quoteSlice.actions;

export default quoteSlice.reducer;

export const selectQuoteOpen = (state: { quote: QuoteUiState }) =>
  state.quote.open;
export const selectQuoteService = (state: { quote: QuoteUiState }) =>
  state.quote.service;
export const selectQuotePrefill = (state: { quote: QuoteUiState }) =>
  state.quote.prefill;

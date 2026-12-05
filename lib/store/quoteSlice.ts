// Slice de UI del cotizador: abre el sheet desde cualquier parte del
// sitio, opcionalmente con un servicio preseleccionado.
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type QuoteService = "tours" | "transport";

export type QuoteUiState = {
  open: boolean;
  service: QuoteService;
};

const initialState: QuoteUiState = { open: false, service: "tours" };

const quoteSlice = createSlice({
  name: "quote",
  initialState,
  reducers: {
    openQuote(state, action: PayloadAction<QuoteService | undefined>) {
      state.open = true;
      if (action.payload) state.service = action.payload;
    },
    closeQuote(state) {
      state.open = false;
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

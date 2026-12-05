// Store Redux del front. Se monta una sola vez en <Providers /> (layout).
// customers: formulario /contacto + bandeja /mensajes.
// tours: solo listado del backend (GET /tours); el CRUD vive en el panel.
// cart: carrito de la tienda, local con persistencia en localStorage.
import { configureStore } from "@reduxjs/toolkit";
import aiPlannerReducer from "./aiPlannerSlice";
import cartReducer from "./cartSlice";
import customersReducer from "./customersSlice";
import faqsReducer from "./faqsSlice";
import quoteReducer from "./quoteSlice";
import toursReducer from "./toursSlice";

export const store = configureStore({
  reducer: {
    aiPlanner: aiPlannerReducer,
    cart: cartReducer,
    customers: customersReducer,
    faqs: faqsReducer,
    quote: quoteReducer,
    tours: toursReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;

"use client";

import { useEffect } from "react";
import { useAppDispatch } from "@/lib/store/hooks";
import { hydrate } from "@/lib/store/cartSlice";

/**
 * Carga el carrito guardado en localStorage una sola vez al montar.
 * Vive dentro de <Providers /> en el layout para que aplique a todo el
 * sitio (badge del Header y página /carrito).
 */
export default function CartHydrator() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(hydrate());
  }, [dispatch]);

  return null;
}

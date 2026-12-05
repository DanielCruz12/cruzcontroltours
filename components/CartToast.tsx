"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { dismissToast, selectCartToast } from "@/lib/store/cartSlice";
import { CheckIcon, XIcon } from "./icons";

const VISIBLE_MS = 2600;
const LEAVE_MS = 250;

/**
 * Toast "agregado al carrito": aparece cada vez que se agrega un producto
 * (ver `toast` en el slice), se oculta solo y enlaza a /carrito.
 * Vive dentro de <Providers /> en el layout.
 */
export default function CartToast() {
  const dispatch = useAppDispatch();
  const toast = useAppSelector(selectCartToast);
  const [leaving, setLeaving] = useState(false);

  // Cada toast nuevo reinicia el temporizador de salida.
  useEffect(() => {
    if (!toast) return;
    setLeaving(false);
    const timer = window.setTimeout(() => setLeaving(true), VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Al terminar la salida se limpia el estado.
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => dispatch(dismissToast()), LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, dispatch]);

  if (!toast) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex justify-center px-4 sm:bottom-6"
    >
      <div
        key={toast.key}
        role="status"
        className={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-neutral-900 py-3 pl-4 pr-3 text-white shadow-xl shadow-neutral-900/25 transition-all duration-300 motion-safe:animate-[cookie-in_300ms_ease-out] ${
          leaving ? "translate-y-4 opacity-0" : ""
        }`}
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#25D366] text-white">
          <CheckIcon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">Agregado al carrito</p>
          <p className="truncate text-[13px] text-white/70">
            {toast.qty}x {toast.title}
          </p>
        </div>
        <Link
          href="/carrito"
          onClick={() => dispatch(dismissToast())}
          className="shrink-0 rounded-full bg-white px-4 py-2 text-[13px] font-bold text-neutral-900 transition-colors hover:bg-neutral-200"
        >
          Ver carrito
        </Link>
        <button
          type="button"
          onClick={() => setLeaving(true)}
          aria-label="Cerrar aviso"
          className="grid size-8 shrink-0 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          <XIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}

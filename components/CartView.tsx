"use client";

import Image from "next/image";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  clearCart,
  removeItem,
  selectCartHydrated,
  selectCartItems,
  selectCartTotal,
  setQty,
} from "@/lib/store/cartSlice";
import {
  CartIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
  WhatsAppIcon,
} from "./icons";

const WHATSAPP_NUMBER = "50360503161";

function money(value: number): string {
  return `$${Number.isInteger(value) ? value : value.toFixed(2)}`;
}

function buildOrderUrl(
  items: { title: string; qty: number; price: number }[],
  total: number,
): string {
  const lines = items.map(
    (item) => `• ${item.qty}x ${item.title} — ${money(item.qty * item.price)}`,
  );
  const message = [
    "Hola, quiero hacer un pedido de la tienda:",
    ...lines,
    `Total: ${money(total)}`,
  ].join("\n");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Contenido de /carrito: lista editable + resumen con pedido por WhatsApp. */
export default function CartView() {
  const dispatch = useAppDispatch();
  const hydrated = useAppSelector(selectCartHydrated);
  const items = useAppSelector(selectCartItems);
  const total = useAppSelector(selectCartTotal);

  if (!hydrated) {
    return (
      <p role="status" className="py-10 text-center text-sm font-semibold text-ink-soft">
        Cargando carrito…
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-[24px] bg-white p-8 text-center shadow-sm ring-1 ring-neutral-200 sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-neutral-100 text-neutral-500">
          <CartIcon className="size-7" />
        </span>
        <p className="mt-4 text-xl font-bold text-neutral-900">
          Tu carrito está vacío
        </p>
        <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-neutral-500">
          Explora la tienda y agrega tus favoritos para armar tu pedido.
        </p>
        <Link href="/#tienda" className="btn-negro mt-6 inline-flex">
          Ver la tienda
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
      {/* Lista de productos */}
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex gap-4 rounded-[20px] bg-white p-4 shadow-sm ring-1 ring-neutral-200"
          >
            <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
              <Image
                src={item.image}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold text-neutral-900">
                {item.title}
              </p>
              <p className="mt-0.5 text-sm text-neutral-500">{item.subtitle}</p>
              <p className="mt-1 text-sm font-semibold text-neutral-700">
                {money(item.price)} c/u
              </p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 rounded-full bg-neutral-100 p-1">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(setQty({ id: item.id, qty: item.qty - 1 }))
                    }
                    aria-label={`Quitar uno de ${item.title}`}
                    className="grid size-8 place-items-center rounded-full text-neutral-700 transition-colors hover:bg-white"
                  >
                    <MinusIcon className="size-4" />
                  </button>
                  <span
                    aria-label={`Cantidad: ${item.qty}`}
                    className="min-w-8 text-center text-sm font-bold tabular-nums text-neutral-900"
                  >
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(setQty({ id: item.id, qty: item.qty + 1 }))
                    }
                    aria-label={`Agregar uno más de ${item.title}`}
                    className="grid size-8 place-items-center rounded-full text-neutral-700 transition-colors hover:bg-white"
                  >
                    <PlusIcon className="size-4" />
                  </button>
                </div>
                <p className="text-base font-extrabold text-neutral-900">
                  {money(item.qty * item.price)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dispatch(removeItem(item.id))}
              aria-label={`Quitar ${item.title} del carrito`}
              className="grid size-9 shrink-0 place-items-center self-start rounded-full text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <TrashIcon className="size-4" />
            </button>
          </li>
        ))}
      </ul>

      {/* Resumen */}
      <aside className="rounded-[24px] bg-white p-6 shadow-sm ring-1 ring-neutral-200 lg:sticky lg:top-24">
        <h2 className="text-lg font-extrabold text-neutral-900">Tu pedido</h2>
        <dl className="mt-4 space-y-2 border-t border-neutral-100 pt-4 text-sm">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 text-neutral-600"
            >
              <dt className="truncate">
                {item.qty}x {item.title}
              </dt>
              <dd className="shrink-0 font-semibold text-neutral-900">
                {money(item.qty * item.price)}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex items-baseline justify-between border-t border-neutral-100 pt-4">
          <span className="text-sm font-semibold text-neutral-500">Total</span>
          <span className="text-3xl font-extrabold text-neutral-900">
            {money(total)}
          </span>
        </p>
        <a
          href={buildOrderUrl(items, total)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-neutral-900/10 transition-colors hover:bg-[#1eb856]"
        >
          <WhatsAppIcon className="size-5" />
          Pedir por WhatsApp
        </a>
        <p className="mt-3 text-center text-xs leading-relaxed text-neutral-400">
          Se abrirá WhatsApp con tu pedido listo para enviar. El pago y la
          entrega se coordinan por ese medio.
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4">
          <Link
            href="/#tienda"
            className="text-sm font-semibold text-neutral-900 hover:underline"
          >
            Seguir comprando
          </Link>
          <button
            type="button"
            onClick={() => dispatch(clearCart())}
            className="text-sm font-semibold text-neutral-400 transition-colors hover:text-red-700"
          >
            Vaciar carrito
          </button>
        </div>
      </aside>
    </div>
  );
}

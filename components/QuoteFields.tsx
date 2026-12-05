"use client";

import type { ReactNode } from "react";
import { MinusIcon, PlusIcon, WhatsAppIcon } from "./icons";

export const quoteInputClasses =
  "w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-[15px] text-neutral-900 outline-none transition-colors focus:border-neutral-500";

export function QuoteField({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-neutral-500"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs leading-relaxed text-neutral-400">{hint}</p>
      ) : null}
    </div>
  );
}

export function QuoteStepper({
  value,
  min = 1,
  max = 99,
  label,
  onDecrease,
  onIncrease,
}: {
  value: number;
  min?: number;
  max?: number;
  label: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-neutral-100 p-1">
      <button
        type="button"
        onClick={onDecrease}
        disabled={value <= min}
        aria-label={`Reducir ${label}`}
        className="grid size-8 place-items-center rounded-full text-neutral-700 transition-colors hover:bg-white disabled:opacity-40"
      >
        <MinusIcon className="size-4" />
      </button>
      <span
        aria-label={`${label}: ${value}`}
        className="min-w-8 text-center text-sm font-bold tabular-nums text-neutral-900"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={value >= max}
        aria-label={`Aumentar ${label}`}
        className="grid size-8 place-items-center rounded-full text-neutral-700 transition-colors hover:bg-white disabled:opacity-40"
      >
        <PlusIcon className="size-4" />
      </button>
    </div>
  );
}

/** Resultado de la cotización: desglose + WhatsApp + volver. */
export function QuoteResult({
  lines,
  totalLabel,
  total,
  notes,
  whatsappUrl,
  onBack,
}: {
  lines: { label: string; value: string }[];
  totalLabel: string;
  total: string;
  notes: string[];
  whatsappUrl: string;
  onBack: () => void;
}) {
  return (
    <div>
      <dl className="space-y-2 rounded-2xl bg-neutral-50 p-4 text-sm ring-1 ring-neutral-100">
        {lines.map((line) => (
          <div key={line.label} className="flex justify-between gap-3">
            <dt className="text-neutral-500">{line.label}</dt>
            <dd className="shrink-0 text-right font-semibold text-neutral-900">
              {line.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 flex items-baseline justify-between">
        <span className="text-sm font-semibold text-neutral-500">
          {totalLabel}
        </span>
        <span className="text-3xl font-extrabold text-neutral-900">
          {total}
        </span>
      </p>
      {notes.map((note) => (
        <p key={note} className="mt-2 text-xs leading-relaxed text-neutral-400">
          {note}
        </p>
      ))}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-neutral-900/10 transition-colors hover:bg-[#1eb856]"
      >
        <WhatsAppIcon className="size-5" />
        Enviar por WhatsApp
      </a>
      <button
        type="button"
        onClick={onBack}
        className="mt-3 w-full text-center text-sm font-semibold text-neutral-900 hover:underline"
      >
        Ajustar datos
      </button>
    </div>
  );
}

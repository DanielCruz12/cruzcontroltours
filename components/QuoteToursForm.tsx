"use client";

import { useState, type FormEvent } from "react";
import {
  QUOTE_CONFIG,
  QUOTE_SURCHARGES,
  QUOTE_ZONES,
  getZoneById,
} from "@/lib/quote-catalog";
import { useAppSelector } from "@/lib/store/hooks";
import { selectQuotePrefill } from "@/lib/store/quoteSlice";
import { getTurnstileToken, isTurnstileConfigured } from "@/lib/turnstile";
import { toErrorMessage } from "@/lib/api/client";
import { createQuote } from "@/lib/api/quotes";
import {
  buildWhatsAppUrl,
  formatLongDate,
  money,
  rangeHasWeekend,
  todayISO,
} from "@/lib/quote-utils";
import { QuoteField, QuoteResult, QuoteStepper, quoteInputClasses } from "./QuoteFields";

type Duration = "medioDia" | "diaCompleto" | "variosDias";

const DURATION_LABELS: Record<Duration, string> = {
  medioDia: "Medio día",
  diaCompleto: "Día completo",
  variosDias: "Varios días",
};

type ToursResult = {
  lines: { label: string; value: string }[];
  totalLabel: string;
  total: string;
  whatsappUrl: string;
};

const TODAY = todayISO();

/** Busca la zona cuyo nombre o ejemplos mencionan el destino del prefill. */
function matchZoneId(destination: string | undefined): string | null {
  if (!destination) return null;
  const needle = destination.trim().toLowerCase();
  if (!needle) return null;
  const zone = QUOTE_ZONES.find(
    (candidate) =>
      candidate.name.toLowerCase().includes(needle) ||
      needle.includes(candidate.name.toLowerCase()) ||
      candidate.examples.some(
        (example) =>
          example.toLowerCase().includes(needle) ||
          needle.includes(example.toLowerCase()),
      ),
  );
  return zone?.id ?? null;
}

export default function QuoteToursForm() {
  // El sheet se desmonta al cerrarse: estos iniciales se recalculan en cada
  // apertura, así que el prefill del planificador IA siempre entra fresco.
  const prefill = useAppSelector(selectQuotePrefill);
  const [zoneId, setZoneId] = useState(
    matchZoneId(prefill?.destination) ?? QUOTE_ZONES[0]?.id ?? "",
  );
  const [place, setPlace] = useState(prefill?.destination ?? "");
  const [duration, setDuration] = useState<Duration>(
    prefill?.days && prefill.days > 1 ? "variosDias" : "diaCompleto",
  );
  const [days, setDays] = useState(
    prefill?.days && prefill.days > 1
      ? Math.min(30, Math.max(2, prefill.days))
      : 2,
  );
  const [date, setDate] = useState(
    prefill?.date && prefill.date >= TODAY ? prefill.date : "",
  );
  const [people, setPeople] = useState<number>(
    prefill?.people
      ? Math.min(60, Math.max(1, prefill.people))
      : QUOTE_CONFIG.minPeople,
  );
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ToursResult | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [saving, setSaving] = useState(false);

  const zone = getZoneById(zoneId);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!zone) next.zone = "Elige una zona.";
    if (!date) next.date = "Elige la fecha.";
    else if (date < TODAY) next.date = "La fecha no puede ser pasada.";
    if (people < QUOTE_CONFIG.minPeople)
      next.people = `Mínimo ${QUOTE_CONFIG.minPeople} personas.`;
    if (!nombre.trim()) next.nombre = "Cuéntanos tu nombre.";
    if (!telefono.trim()) next.telefono = "Déjanos tu teléfono.";
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0 || !zone) return;

    // Token anti-bots: el backend lo verifica al guardar (igual que /customers).
    let turnstileToken: string | undefined;
    if (isTurnstileConfigured()) {
      setVerifying(true);
      try {
        turnstileToken = (await getTurnstileToken()) ?? undefined;
        if (!turnstileToken) {
          setFormError("Verificación fallida, inténtalo de nuevo.");
          return;
        }
      } finally {
        setVerifying(false);
      }
    }

    // Precio por persona según duración (null = solo por WhatsApp).
    const perPerson =
      duration === "medioDia"
        ? zone.prices.medioDia
        : duration === "diaCompleto"
          ? zone.prices.diaCompleto
          : zone.prices.diaCompleto != null
            ? zone.prices.diaCompleto +
              (days - 1) * (zone.prices.diaExtra ?? zone.prices.diaCompleto)
            : null;

    const dateLabel = formatLongDate(date);
    const durationLabel =
      duration === "variosDias"
        ? `${days} días desde el ${dateLabel}`
        : `${DURATION_LABELS[duration]} · ${dateLabel}`;
    const destination = place.trim() ? `${place.trim()} (${zone.name})` : zone.name;

    let lines: ToursResult["lines"];
    let totalLabel: string;
    let total: string;
    let whatsappUrl: string;
    let payload: Record<string, unknown>;

    if (perPerson == null) {
      // Sin tarifa: atajo directo a WhatsApp con todo prellenado.
      lines = [
        { label: "Destino", value: destination },
        { label: "Duración", value: DURATION_LABELS[duration] },
        { label: "Fecha", value: dateLabel },
        { label: "Personas", value: String(people) },
      ];
      totalLabel = "Precio";
      total = "A convenir";
      whatsappUrl = buildWhatsAppUrl(QUOTE_CONFIG.whatsapp, [
        "Hola, quiero cotizar un tour:",
        `• Destino: ${destination}`,
        `• Duración: ${DURATION_LABELS[duration]}`,
        `• Fecha: ${dateLabel}`,
        `• Personas: ${people}`,
      ]);
      payload = {
        zoneId: zone.id,
        zoneName: zone.name,
        place: place.trim(),
        duration,
        days: duration === "variosDias" ? days : 1,
        date,
        people,
      };
    } else {
      const factor =
        1 + (rangeHasWeekend(date, date) ? QUOTE_SURCHARGES.weekend : 0);
      const totalValue = perPerson * people * factor;
      const margin = QUOTE_CONFIG.estimateMargin;
      const low = Math.floor(totalValue * (1 - margin));
      const high = Math.ceil(totalValue * (1 + margin));
      const perPersonApprox = Math.round(totalValue / people);

      lines = [
        { label: "Destino", value: destination },
        { label: "Duración", value: durationLabel },
        { label: "Personas", value: String(people) },
        { label: "Por persona (aprox.)", value: money(perPersonApprox) },
      ];
      totalLabel = "Estimado total";
      total = `Entre ${money(low)} y ${money(high)}`;
      whatsappUrl = buildWhatsAppUrl(QUOTE_CONFIG.whatsapp, [
        "Hola, quiero cotizar un tour:",
        `• Destino: ${destination}`,
        `• Duración: ${durationLabel}`,
        `• Personas: ${people}`,
        `Estimado: entre ${money(low)} y ${money(high)} (${money(perPersonApprox)} por persona aprox.)`,
      ]);
      payload = {
        zoneId: zone.id,
        zoneName: zone.name,
        place: place.trim(),
        duration,
        days: duration === "variosDias" ? days : 1,
        date,
        people,
        low,
        high,
        perPerson: perPersonApprox,
      };
    }

    // Se guarda al pulsar "Cotizar": si falla, se muestra el error y no
    // se muestra el resultado (reintentar es gratis, el cálculo es local).
    setSaving(true);
    try {
      await createQuote({
        service: "tours",
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        detail: `${destination} · ${durationLabel} · ${people} ${people === 1 ? "persona" : "personas"}`,
        estimate: total,
        payload,
        turnstileToken,
      });
    } catch (error) {
      setFormError(toErrorMessage(error));
      return;
    } finally {
      setSaving(false);
    }

    setResult({ lines, totalLabel, total, whatsappUrl });
  };

  if (result) {
    return (
      <QuoteResult
        lines={result.lines}
        totalLabel={result.totalLabel}
        total={result.total}
        notes={[QUOTE_CONFIG.includedNote, QUOTE_CONFIG.estimateNote]}
        whatsappUrl={result.whatsappUrl}
        onBack={() => setResult(null)}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {prefill && (
        <p className="rounded-2xl bg-neutral-100 px-4 py-3 text-sm leading-relaxed text-neutral-600">
          Datos traídos de tu itinerario con IA. Revísalos y confirma tu
          cotización.
          {prefill.notes ? (
            <span className="mt-1 block text-neutral-500">{prefill.notes}</span>
          ) : null}
        </p>
      )}
      <QuoteField label="Zona del destino" htmlFor="quote-zona" error={errors.zone}>
        <select
          id="quote-zona"
          value={zoneId}
          onChange={(event) => setZoneId(event.target.value)}
          className={quoteInputClasses}
        >
          {QUOTE_ZONES.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </QuoteField>
      {zone && (
        <p className="-mt-2 text-xs leading-relaxed text-neutral-400">
          Ej.: {zone.examples.join(" · ")}
        </p>
      )}

      <QuoteField
        label="Destino específico (opcional)"
        htmlFor="quote-destino"
        hint="Si tienes un lugar en mente, escríbelo y lo incluimos en tu cotización."
      >
        <input
          id="quote-destino"
          type="text"
          value={place}
          onChange={(event) => setPlace(event.target.value)}
          placeholder="Ej.: cascadas de Juayúa"
          maxLength={120}
          className={quoteInputClasses}
        />
      </QuoteField>

      <QuoteField label="Duración" htmlFor="quote-duracion">
        <select
          id="quote-duracion"
          value={duration}
          onChange={(event) => setDuration(event.target.value as Duration)}
          className={quoteInputClasses}
        >
          {(Object.keys(DURATION_LABELS) as Duration[]).map((option) => (
            <option key={option} value={option}>
              {DURATION_LABELS[option]}
            </option>
          ))}
        </select>
      </QuoteField>

      {duration === "variosDias" && (
        <QuoteField label="Cantidad de días">
          <QuoteStepper
            value={days}
            min={2}
            max={30}
            label="días"
            onDecrease={() => setDays((value) => Math.max(2, value - 1))}
            onIncrease={() => setDays((value) => Math.min(30, value + 1))}
          />
        </QuoteField>
      )}

      <div className="grid grid-cols-2 gap-4">
        <QuoteField
          label={duration === "variosDias" ? "Fecha de inicio" : "Fecha"}
          htmlFor="quote-fecha"
          error={errors.date}
        >
          <input
            id="quote-fecha"
            type="date"
            value={date}
            min={TODAY}
            onChange={(event) => setDate(event.target.value)}
            className={quoteInputClasses}
          />
        </QuoteField>
        <QuoteField label="Personas" error={errors.people}>
          <QuoteStepper
            value={people}
            min={1}
            max={60}
            label="personas"
            onDecrease={() => setPeople((value) => Math.max(1, value - 1))}
            onIncrease={() => setPeople((value) => Math.min(60, value + 1))}
          />
        </QuoteField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <QuoteField
          label="Tu nombre"
          htmlFor="quote-nombre"
          error={errors.nombre}
        >
          <input
            id="quote-nombre"
            type="text"
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
            placeholder="Ej.: María Pérez"
            maxLength={200}
            autoComplete="name"
            className={quoteInputClasses}
          />
        </QuoteField>
        <QuoteField
          label="Teléfono / WhatsApp"
          htmlFor="quote-telefono"
          error={errors.telefono}
          hint="Te escribiremos aquí para confirmar."
        >
          <input
            id="quote-telefono"
            type="tel"
            value={telefono}
            onChange={(event) => setTelefono(event.target.value)}
            placeholder="Ej.: 6050 3161"
            maxLength={50}
            autoComplete="tel"
            className={quoteInputClasses}
          />
        </QuoteField>
      </div>

      {formError && (
        <p role="alert" className="text-sm font-semibold text-red-700">
          {formError}
        </p>
      )}
      <button
        type="submit"
        disabled={verifying || saving}
        className="btn-negro mt-2 w-full"
      >
        {verifying ? "Verificando…" : saving ? "Guardando…" : "Cotizar tour"}
      </button>
    </form>
  );
}

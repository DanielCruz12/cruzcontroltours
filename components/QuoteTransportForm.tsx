"use client";

import { useState, type FormEvent } from "react";
import {
  DELIVERY_FEES,
  PRIVATE_SERVICE,
  QUOTE_CONFIG,
  QUOTE_SURCHARGES,
  QUOTE_ZONES,
  RENTAL_RULES,
  RENTAL_VEHICLES,
  getVehicleById,
  getZoneById,
} from "@/lib/quote-catalog";
import {
  buildWhatsAppUrl,
  daysBetweenInclusive,
  formatLongDate,
  money,
  rangeHasWeekend,
  todayISO,
} from "@/lib/quote-utils";
import { QuoteField, QuoteResult, QuoteStepper, quoteInputClasses } from "./QuoteFields";
import { getTurnstileToken, isTurnstileConfigured } from "@/lib/turnstile";
import { toErrorMessage } from "@/lib/api/client";
import { createQuote } from "@/lib/api/quotes";

type TransportMode = "rental" | "private";

type TransportResult = {
  lines: { label: string; value: string }[];
  totalLabel: string;
  total: string;
  whatsappUrl: string;
};

const TODAY = todayISO();

export default function QuoteTransportForm() {
  const [mode, setMode] = useState<TransportMode>("rental");
  const [vehicleId, setVehicleId] = useState(RENTAL_VEHICLES[0]?.id ?? "");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [people, setPeople] = useState(2);
  const [deliveryZoneId, setDeliveryZoneId] = useState(QUOTE_ZONES[0]?.id ?? "");
  const [pickup, setPickup] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TransportResult | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [saving, setSaving] = useState(false);

  const vehicle = getVehicleById(vehicleId);
  const deliveryZone = getZoneById(deliveryZoneId);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (mode === "rental" && !vehicle) next.vehicle = "Elige un vehículo.";
    if (!from) next.from = "Elige la fecha inicial.";
    else if (from < TODAY) next.from = "La fecha no puede ser pasada.";
    if (!to) next.to = "Elige la fecha final.";
    else if (from && to < from) next.to = "Debe ser igual o posterior al inicio.";
    const days = from && to ? daysBetweenInclusive(from, to) : null;
    const minDays = mode === "rental" ? RENTAL_RULES.minDays : PRIVATE_SERVICE.minDays;
    if (days != null && days < minDays)
      next.to = `Mínimo ${minDays} ${minDays === 1 ? "día" : "días"}.`;
    if (people < 1) next.people = "Indica cuántas personas viajan.";
    if (mode === "rental" && !deliveryZone) next.delivery = "Elige la zona de entrega.";
    if (!nombre.trim()) next.nombre = "Cuéntanos tu nombre.";
    if (!telefono.trim()) next.telefono = "Déjanos tu teléfono.";
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0 || days == null) return;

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

    const factor =
      1 + (rangeHasWeekend(from, to) ? QUOTE_SURCHARGES.weekend : 0);
    const rangeLabel = `${formatLongDate(from)} → ${formatLongDate(to)} (${days} ${days === 1 ? "día" : "días"})`;
    const peopleLabel = `${people} ${people === 1 ? "persona" : "personas"}`;

    let lines: TransportResult["lines"];
    let total: string;
    let detail: string;
    let whatsappUrl: string;
    let payload: Record<string, unknown>;
    const totalLabel = "Total estimado";

    if (mode === "rental" && vehicle && deliveryZone) {
      const subtotal = vehicle.pricePerDay * days * factor;
      const fee = DELIVERY_FEES[deliveryZone.id] ?? 0;
      const totalValue = Math.round(subtotal + fee);
      lines = [
        { label: "Vehículo", value: `${vehicle.name} · ${vehicle.seats}` },
        { label: "Período", value: rangeLabel },
        { label: "Alquiler", value: `${money(vehicle.pricePerDay)} × ${days} días` },
        {
          label: `Entrega (${deliveryZone.name})`,
          value: fee === 0 ? "Gratis" : money(fee),
        },
        { label: "Personas", value: String(people) },
      ];
      total = money(totalValue);
      detail = `Alquiler ${vehicle.name} · ${rangeLabel} · ${peopleLabel}`;
      whatsappUrl = buildWhatsAppUrl(QUOTE_CONFIG.whatsapp, [
        "Hola, quiero cotizar un alquiler:",
        `• Vehículo: ${vehicle.name} (${vehicle.seats})`,
        `• Período: ${rangeLabel}`,
        `• Personas: ${people}`,
        `• Entrega: ${deliveryZone.name}${fee === 0 ? " (gratis)" : ` (${money(fee)})`}`,
        `Total estimado: ${money(totalValue)}`,
      ]);
      payload = {
        mode,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        from,
        to,
        days,
        people,
        deliveryZoneId: deliveryZone.id,
        deliveryZoneName: deliveryZone.name,
        deliveryFee: fee,
        total: totalValue,
      };
    } else {
      // Servicio privado con motorista.
      const totalValue = Math.round(PRIVATE_SERVICE.pricePerDay * days * factor);
      const pickupLabel = pickup.trim() ? pickup.trim() : "A convenir";
      lines = [
        { label: "Servicio", value: "Privado con motorista" },
        { label: "Período", value: rangeLabel },
        {
          label: "Tarifa",
          value: `${money(PRIVATE_SERVICE.pricePerDay)} × ${days} ${days === 1 ? "día" : "días"}`,
        },
        { label: "Personas", value: String(people) },
        { label: "Recoger en", value: pickupLabel },
      ];
      total = money(totalValue);
      detail = `Privado con motorista · ${rangeLabel} · ${peopleLabel}`;
      whatsappUrl = buildWhatsAppUrl(QUOTE_CONFIG.whatsapp, [
        "Hola, quiero cotizar un servicio privado con motorista:",
        `• Período: ${rangeLabel}`,
        `• Personas: ${people}`,
        `• Recoger en: ${pickupLabel}`,
        `Total estimado: ${money(totalValue)}`,
      ]);
      payload = {
        mode,
        from,
        to,
        days,
        people,
        pickup: pickup.trim(),
        total: totalValue,
      };
    }

    // Se guarda al pulsar "Cotizar": si falla, se muestra el error y no
    // se muestra el resultado (reintentar es gratis, el cálculo es local).
    setSaving(true);
    try {
      await createQuote({
        service: "transport",
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        detail,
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
        notes={
          mode === "rental"
            ? [
                vehicle?.withDriverOnly
                  ? "Este vehículo solo se alquila con motorista."
                  : `Alquiler mínimo de ${RENTAL_RULES.minDays} días.`,
                QUOTE_CONFIG.estimateNote,
              ]
            : [PRIVATE_SERVICE.note, QUOTE_CONFIG.estimateNote]
        }
        whatsappUrl={result.whatsappUrl}
        onBack={() => setResult(null)}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div
        role="group"
        aria-label="Modalidad"
        className="grid grid-cols-2 gap-1 rounded-2xl bg-neutral-100 p-1"
      >
        {(
          [
            { id: "rental", label: "Alquiler" },
            { id: "private", label: "Con motorista" },
          ] as { id: TransportMode; label: string }[]
        ).map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={mode === option.id}
            onClick={() => setMode(option.id)}
            className={`rounded-xl px-3 py-2 text-sm transition-colors ${
              mode === option.id
                ? "bg-white font-bold text-neutral-900 shadow-sm"
                : "font-medium text-neutral-500 hover:text-neutral-800"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {mode === "rental" && (
        <QuoteField label="Vehículo" htmlFor="quote-vehiculo" error={errors.vehicle}>
          <select
            id="quote-vehiculo"
            value={vehicleId}
            onChange={(event) => setVehicleId(event.target.value)}
            className={quoteInputClasses}
          >
            {RENTAL_VEHICLES.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name} · {option.seats} · {money(option.pricePerDay)}/día
              </option>
            ))}
          </select>
        </QuoteField>
      )}
      {mode === "rental" && vehicle?.withDriverOnly && (
        <p className="-mt-2 text-xs leading-relaxed text-neutral-400">
          Este vehículo solo se alquila con motorista.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4">
        <QuoteField label="Desde" htmlFor="quote-desde" error={errors.from}>
          <input
            id="quote-desde"
            type="date"
            value={from}
            min={TODAY}
            onChange={(event) => setFrom(event.target.value)}
            className={quoteInputClasses}
          />
        </QuoteField>
        <QuoteField label="Hasta" htmlFor="quote-hasta" error={errors.to}>
          <input
            id="quote-hasta"
            type="date"
            value={to}
            min={from || TODAY}
            onChange={(event) => setTo(event.target.value)}
            className={quoteInputClasses}
          />
        </QuoteField>
      </div>

      <div className="grid grid-cols-2 gap-4">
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
        {mode === "rental" ? (
          <QuoteField
            label="Entrega del vehículo"
            htmlFor="quote-entrega"
            error={errors.delivery}
          >
            <select
              id="quote-entrega"
              value={deliveryZoneId}
              onChange={(event) => setDeliveryZoneId(event.target.value)}
              className={quoteInputClasses}
            >
              {QUOTE_ZONES.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </QuoteField>
        ) : (
          <QuoteField
            label="¿Dónde te recogemos?"
            htmlFor="quote-recoger"
            hint="Opcional, lo confirmamos por WhatsApp."
          >
            <input
              id="quote-recoger"
              type="text"
              value={pickup}
              onChange={(event) => setPickup(event.target.value)}
              placeholder="Ej.: hotel en San Salvador"
              maxLength={120}
              className={quoteInputClasses}
            />
          </QuoteField>
        )}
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
        {verifying
          ? "Verificando…"
          : saving
            ? "Guardando…"
            : `Cotizar ${mode === "rental" ? "alquiler" : "servicio"}`}
      </button>
    </form>
  );
}

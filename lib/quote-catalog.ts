// ═══════════════════════════════════════════════════════════════════
// CATÁLOGO DE COTIZACIONES — Cruz Control Tours
// ───────────────────────────────────────────────────────────────────
// Edita este archivo para cambiar precios, zonas o vehículos. Todo lo
// que veas con un número es un precio en USD.
//
// · Tours: precio POR PERSONA (ya incluye transporte, motorista, guía,
//   entradas y alimentación, salvo que cambies la nota de abajo).
// · Alquiler: precio POR DÍA por vehículo.
// · `null` en un precio = no se ofrece → el cotizador manda a WhatsApp.
//
// ⚠️ Todos los precios son EJEMPLO excepto donde dice "(confirmado)".
//    Reemplázalos con tus tarifas reales antes de publicar.
// ═══════════════════════════════════════════════════════════════════

// ── 1. CONFIGURACIÓN GENERAL ─────────────────────────────────────────

export const QUOTE_CONFIG = {
  /** WhatsApp que recibe las cotizaciones (código país + número). */
  whatsapp: "50360503161",
  /** Margen del rango estimado en tours a pedido: 0.15 = ±15%. */
  estimateMargin: 0.15,
  /** Mínimo de personas para un tour. */
  minPeople: 2,
  /** Nota de "qué incluye" que se muestra junto al precio. */
  includedNote:
    "Incluye transporte, motorista, guía profesional, entradas y alimentación.",
  /** Nota al pie del estimado. */
  estimateNote:
    "Precio estimado. El total final se confirma por WhatsApp.",
} as const;

// ── 2. ZONAS DE TOURS (precio por persona) ───────────────────────────
// `medioDia`: tours de hasta ~5 horas. `diaCompleto`: ~8-10 horas.
// `diaExtra`: precio por cada día adicional en tours de varios días.

export type ZonePrices = {
  medioDia: number | null;
  diaCompleto: number | null;
  diaExtra: number | null;
};

export type QuoteZone = {
  id: string;
  name: string;
  /** Destinos de ejemplo para orientar al cliente. */
  examples: string[];
  prices: ZonePrices;
};

export const QUOTE_ZONES: QuoteZone[] = [
  {
    id: "san-salvador",
    name: "San Salvador y alrededores",
    examples: ["Centro histórico", "El Boquerón", "Suchitoto", "Planes de Renderos"],
    prices: { medioDia: 20, diaCompleto: 28, diaExtra: 25 },
  },
  {
    id: "occidente",
    name: "Occidente",
    examples: ["Volcán de Santa Ana", "Cerro Verde", "Lago de Coatepeque", "Izalco"],
    prices: { medioDia: 25, diaCompleto: 38, diaExtra: 35 },
  },
  {
    id: "ruta-flores",
    name: "Ruta de las Flores",
    examples: ["Juayúa", "Ataco", "Apaneca", "Nahuizalco", "Salcoatitán"],
    // diaCompleto coincide con el tour de catálogo ($45).
    prices: { medioDia: 30, diaCompleto: 45, diaExtra: 40 },
  },
  {
    id: "playas",
    name: "Playas de La Libertad",
    examples: ["El Tunco", "El Zonte", "El Sunzal", "El Palmarcito"],
    prices: { medioDia: 25, diaCompleto: 40, diaExtra: 35 },
  },
  {
    id: "oriente",
    name: "Oriente",
    examples: ["Alegría", "Conchagua", "Golfo de Fonseca", "Playa El Cuco"],
    prices: { medioDia: 30, diaCompleto: 48, diaExtra: 42 },
  },
  {
    id: "norte",
    name: "Norte y montaña",
    examples: ["El Pital", "La Palma", "Chalatenango", "Citalá"],
    // diaCompleto $35 (confirmado: tour El Pital todo incluido).
    prices: { medioDia: 25, diaCompleto: 35, diaExtra: 30 },
  },
];

// ── 3. ALQUILER DE VEHÍCULOS (precio por día) ─────────────────────────

export type RentalVehicle = {
  id: string;
  name: string;
  seats: string;
  pricePerDay: number;
  /** true = solo se alquila con motorista (ej. microbús). */
  withDriverOnly?: boolean;
};

export const RENTAL_RULES = {
  /** Mínimo de días para cualquier alquiler (confirmado). */
  minDays: 2,
} as const;

export const RENTAL_VEHICLES: RentalVehicle[] = [
  { id: "sedan", name: "Sedán", seats: "4 pasajeros", pricePerDay: 45 },
  { id: "suv", name: "SUV", seats: "5 pasajeros", pricePerDay: 65 },
  { id: "van", name: "Van / Hiace", seats: "12 pasajeros", pricePerDay: 95 },
  {
    id: "microbus",
    name: "Microbús con motorista",
    seats: "20+ pasajeros",
    pricePerDay: 160,
    withDriverOnly: true,
  },
];

// ── 4. SERVICIO PRIVADO (traslados con motorista, precio por día) ─────
// ⚠️ Modelo por confirmar: si lo cobras por tramo, por hora o distinto,
//    dímelo y ajusto esta sección.

export const PRIVATE_SERVICE = {
  /** Precio por día con motorista (vehículo según cantidad de personas). */
  pricePerDay: 120,
  minDays: 1,
  note: "Incluye motorista y combustible. Vehículo según tu grupo.",
} as const;

// ── 5. ENTREGA DEL VEHÍCULO (cargo fijo según zona) ───────────────────
// 0 = entrega gratis. Las zonas son las mismas de la sección 2.

export const DELIVERY_FEES: Record<string, number> = {
  "san-salvador": 0,
  occidente: 15,
  "ruta-flores": 15,
  playas: 10,
  oriente: 25,
  norte: 20,
};

// ── 6. RECARGOS OPCIONALES ───────────────────────────────────────────
// 0 = sin recargo. 0.10 = +10%, 0.20 = +20%.

export const QUOTE_SURCHARGES = {
  /** Aplica si alguna fecha del servicio cae en fin de semana. */
  weekend: 0,
  /** Aplica en feriados nacionales (lista por definir). */
  holiday: 0,
} as const;

// ── Helpers (no necesitas editar debajo de aquí) ─────────────────────

export function getZoneById(id: string): QuoteZone | undefined {
  return QUOTE_ZONES.find((zone) => zone.id === id);
}

export function getVehicleById(id: string): RentalVehicle | undefined {
  return RENTAL_VEHICLES.find((vehicle) => vehicle.id === id);
}

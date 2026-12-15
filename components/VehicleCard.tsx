"use client";

import Image from "next/image";
import type { ApiVehicle } from "@/lib/api/vehicles";
import { resolveImageUrl } from "@/lib/cloudfront";
import { useAppDispatch } from "@/lib/store/hooks";
import { openQuote } from "@/lib/store/quoteSlice";
import { ImageIcon } from "./icons";

export default function VehicleCard({ vehicle }: { vehicle: ApiVehicle }) {
  const dispatch = useAppDispatch();
  const image = resolveImageUrl(vehicle.images?.[0] ?? "");
  const price = Number(vehicle.price);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-charcoal/5 transition-shadow hover:shadow-lg hover:shadow-charcoal/10">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-sky-pale">
        {image ? (
          <Image
            src={image}
            alt={vehicle.title}
            fill
            sizes="(max-width: 767px) 360px, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 20vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <div className="flex flex-col items-center gap-2 px-6 text-center">
              <ImageIcon className="size-10 text-sky-deep/40" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-deep/60">
                Foto próximamente
              </p>
            </div>
          </div>
        )}
        {/* Degradado inferior para legibilidad */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-charcoal/85 via-charcoal/35 to-transparent" />

        {/* Alias sobre la imagen */}
        <p className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink backdrop-blur-sm">
          {vehicle.alias}
        </p>

        {/* Título sobre la imagen */}
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          {/* Altura fija de dos líneas para que todas las cards midan igual */}
          <h3 className="line-clamp-2 min-h-[2.75em] text-sm font-bold leading-snug sm:text-lg">
            {vehicle.title}
          </h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 py-3.5">
        {vehicle.description && (
          <p className="line-clamp-2 text-[13px] leading-relaxed text-neutral-500">
            {vehicle.description}
          </p>
        )}
        <p className="mt-auto pt-3 text-right leading-none">
          <span className="text-[11px] font-medium text-ink-faint">
            Desde{" "}
          </span>
          <span className="text-base font-extrabold text-neutral-900 sm:text-lg">
            ${Number.isFinite(price) ? price : vehicle.price}
          </span>
        </p>
        <button
          type="button"
          onClick={() =>
            dispatch(
              openQuote({
                service: "transport",
                prefill: {
                  notes: `Vehículo: ${vehicle.title} (${vehicle.alias})`,
                },
              }),
            )
          }
          className="btn-negro mt-3 w-full"
        >
          Cotizar este vehículo
        </button>
      </div>
    </article>
  );
}

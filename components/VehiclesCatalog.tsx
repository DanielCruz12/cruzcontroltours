"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchVehicles } from "@/lib/store/vehiclesSlice";
import VehicleCard from "./VehicleCard";
import VehiclesSkeleton from "./VehiclesSkeleton";

/** Catálogo de /cars: todos los vehículos del backend (sin datos de prueba). */
export default function VehiclesCatalog() {
  const dispatch = useAppDispatch();
  const { items, listStatus, listError } = useAppSelector(
    (state) => state.vehicles,
  );

  useEffect(() => {
    if (listStatus === "idle") dispatch(fetchVehicles());
  }, [dispatch, listStatus]);

  const retry = () => dispatch(fetchVehicles());

  if (listStatus === "loading" || listStatus === "idle") {
    return <VehiclesSkeleton count={8} />;
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-2xl border border-dashed border-charcoal/15 bg-white px-6 py-14 text-center">
        <p className="text-base text-charcoal sm:text-lg">
          No pudimos cargar los vehículos
        </p>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-ink-soft sm:text-sm">
          {listError ?? "Ocurrió un error inesperado. Inténtalo de nuevo."}
        </p>
        <button type="button" onClick={retry} className="btn-negro mt-6">
          Reintentar
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-charcoal/15 bg-white px-6 py-14 text-center">
        <p className="text-base text-charcoal sm:text-lg">
          Aún no hay vehículos publicados
        </p>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-ink-soft sm:text-sm">
          Estamos preparando la flota. Vuelve pronto.
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-sm font-semibold text-ink-soft">
        <span className="font-extrabold text-primary">{items.length}</span>{" "}
        vehículos disponibles
      </p>
      <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 sm:gap-6">
        {items.map((vehicle) => (
          <li key={vehicle.id}>
            <VehicleCard vehicle={vehicle} />
          </li>
        ))}
      </ul>
    </>
  );
}

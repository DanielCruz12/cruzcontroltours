"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchTours } from "@/lib/store/toursSlice";
import { toCardTour } from "@/lib/tour-adapters";
import TourCard from "./TourCard";
import ToursSkeleton from "./ToursSkeleton";

/** Catálogo de /tours: todos los tours activos del backend (sin datos de prueba). */
export default function ToursCatalog() {
  const dispatch = useAppDispatch();
  const { items, listStatus, listError } = useAppSelector(
    (state) => state.tours,
  );

  useEffect(() => {
    if (listStatus === "idle") dispatch(fetchTours());
  }, [dispatch, listStatus]);

  const tours = items.filter((tour) => tour.active).map((tour) => toCardTour(tour));
  const retry = () => dispatch(fetchTours());

  if (listStatus === "loading" || listStatus === "idle") {
    return <ToursSkeleton count={8} />;
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-2xl border border-dashed border-charcoal/15 bg-white px-6 py-14 text-center">
        <p className="text-base text-charcoal sm:text-lg">
          No pudimos cargar los tours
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

  if (tours.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-charcoal/15 bg-white px-6 py-14 text-center">
        <p className="text-base text-charcoal sm:text-lg">
          Aún no hay tours publicados
        </p>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-ink-soft sm:text-sm">
          Estamos preparando nuevas experiencias. Vuelve pronto.
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-sm font-semibold text-ink-soft">
        <span className="font-extrabold text-primary">{tours.length}</span>{" "}
        tours disponibles
      </p>
      <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 sm:gap-6">
        {tours.map((tour) => (
          <li key={tour.id}>
            <TourCard tour={tour} />
          </li>
        ))}
      </ul>
    </>
  );
}

/** Esqueleto de carga con la misma retícula que el catálogo de vehículos. */
export default function VehiclesSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div aria-busy="true">
      <p className="sr-only">Cargando vehículos…</p>
      <ul
        aria-hidden="true"
        className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 sm:gap-6"
      >
        {Array.from({ length: count }, (_, index) => (
          <li key={index}>
            <div className="animate-pulse overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-charcoal/5">
              {/* Foto + título sobre la imagen */}
              <div className="relative aspect-[4/5] bg-sky-pale">
                <div className="absolute inset-x-4 bottom-4 space-y-2">
                  <div className="h-4 rounded-full bg-white/60" />
                  <div className="h-4 w-2/3 rounded-full bg-white/60" />
                </div>
              </div>
              {/* Descripción + precio + botón */}
              <div className="space-y-2.5 px-4 py-3.5">
                <div className="h-3 rounded-full bg-ink/10" />
                <div className="ml-auto h-4 w-1/4 rounded-full bg-ink/10" />
                <div className="h-9 rounded-full bg-ink/10" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

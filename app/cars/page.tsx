import type { Metadata } from "next";
import CtaSection from "@/components/CtaSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import VehiclesCatalog from "@/components/VehiclesCatalog";

export const metadata: Metadata = {
  alternates: { canonical: "/cars" },
  title: "Alquiler de vehículos en El Salvador — Cruz Control Tours",
  description:
    "Sedanes, SUVs y vans en excelente estado, con o sin conductor, por día o por semana. Explora la flota disponible de Cruz Control Tours.",
};

export default function CarsPage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Encabezado de la página (con espacio para el navbar flotante) */}
        <section className="bg-charcoal pb-12 pt-24 sm:pb-16 sm:pt-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <p className="pill-blanco">Cruz Control Tours</p>
            <h1 className="titulo-display mt-4 text-white">
              Alquiler de vehículos
            </h1>
            <p className="mt-3 max-w-xl text-xs leading-relaxed text-white/70 sm:text-base">
              Sedanes, SUVs y vans en excelente estado, con o sin conductor.
              Elige tu vehículo y cotiza en un clic.
            </p>
          </div>
        </section>

        {/* Catálogo */}
        <section className="bg-surface py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <VehiclesCatalog />
          </div>
        </section>
      </main>
      <CtaSection />
      <Footer />
    </>
  );
}

"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { initGlobalAnimations } from "@/lib/animations";

gsap.registerPlugin(ScrollTrigger);

// useLayoutEffect en cliente, useEffect en servidor (evita el aviso de SSR).
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Infraestructura de scroll y animación. No renderiza nada.
 * - Lenis (lerp 0.08) sincronizado con ScrollTrigger vía gsap.ticker.
 * - Re-registra las animaciones globales en cada cambio de ruta.
 * - Con prefers-reduced-motion no activa ni Lenis ni animaciones.
 */
export default function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const firstPath = useRef(pathname);

  // Lenis vive mientras viva el layout (una sola instancia).
  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    if (prefersReducedMotion()) {
      return () => {
        window.history.scrollRestoration = previousScrollRestoration;
      };
    }

    const lenis = new Lenis({ lerp: 0.06 });
    lenis.scrollTo(0, { immediate: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Pausa por modales (AiPlannerModal): Lenis mueve el scroll por vía
    // programática y el overflow:hidden no lo frena. Contador por si dos
    // modales piden pausa a la vez.
    let locks = 0;
    const onStop = () => {
      locks += 1;
      lenis.stop();
    };
    const onStart = () => {
      locks = Math.max(0, locks - 1);
      if (locks === 0) lenis.start();
    };
    window.addEventListener("cct:lenis-stop", onStop);
    window.addEventListener("cct:lenis-start", onStart);

    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      window.removeEventListener("cct:lenis-stop", onStop);
      window.removeEventListener("cct:lenis-start", onStart);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  // Al cambiar de página se vuelve al inicio: sin esto, Lenis conserva su
  // valor interno y arrastra la página nueva hacia la posición anterior.
  // Corre antes de pintar para no mostrar un flashazo. La carga inicial
  // se respeta (por si se entra con un #ancla) y los cambios solo de
  // hash no disparan el efecto (pathname no incluye el hash).
  useIsomorphicLayoutEffect(() => {
    if (firstPath.current === pathname) return;
    firstPath.current = pathname;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  // Las animaciones se re-registran por ruta (limpian las anteriores).
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = initGlobalAnimations();
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [pathname]);

  return null;
}

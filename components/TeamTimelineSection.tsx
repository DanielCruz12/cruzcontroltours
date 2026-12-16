/* eslint-disable react-hooks/immutability */
"use client";

import { useEffect, useRef, useState } from "react";
import type { FocusEvent } from "react";
import gsap from "gsap";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
  ShieldCheckIcon,
  StarIcon,
  UsersIcon,
} from "./icons";

const AUTOPLAY_MS = 8_000;

// Miembros del equipo en el orden de las fotos de public/team
// (1.jpeg → Griselda, 2.jpeg → Tony, …). La 1.jpeg es un placeholder
// temporal (gatito) hasta tener la foto real de Griselda.
// Años pendientes: pasar `years` en cada miembro cuando se confirmen.
type Member = {
  id: string;
  name: string;
  /** Apodo que se muestra junto al nombre (opcional). */
  nickname?: string;
  role: string;
  years: number | null;
  chips: string[];
  /** Tareas que hace esta persona en la empresa (columna derecha). */
  duties: { title: string; desc: string }[];
  photo: string | null;
};

const MEMBERS: Member[] = [
  {
    id: "griselda",
    name: "Griselda Blanco Cruz",
    role: "Gerente General · Administración",
    years: null,
    chips: ["Dirección", "Administración", "Gestión"],
    duties: [
      {
        title: "Dirección general",
        desc: "Supervisión integral de la operación y del equipo.",
      },
      {
        title: "Administración",
        desc: "Gestión de recursos, finanzas y procesos internos.",
      },
      {
        title: "Control de calidad",
        desc: "Estándares de servicio en cada tour y traslado.",
      },
      {
        title: "Relaciones institucionales",
        desc: "Alianzas y representación de la empresa.",
      },
    ],
    photo: "/team/1.jpeg",
  },
  {
    id: "tony",
    name: "Tony Cruz",
    nickname: "El Gallo",
    role: "CEO y Fundador · Dirección General",
    years: null,
    chips: ["Dirección", "Estrategia", "Liderazgo"],
    duties: [
      {
        title: "Dirección general",
        desc: "Liderazgo estratégico y visión integral de la operación.",
      },
      {
        title: "Gestión ejecutiva",
        desc: "Toma de decisiones clave, alianzas y crecimiento del negocio.",
      },
      {
        title: "Supervisión de áreas",
        desc: "Alineación de operaciones, flota, tours y atención al cliente.",
      },
      {
        title: "Cultura y marca",
        desc: "Representación institucional y respaldo directo en campo.",
      },
    ],
    photo: "/team/2.jpeg",
  },
  {
    id: "monica",
    name: "Mónica Cruz",
    role: "Gerente de Operaciones · Coordinadora de Tours",
    years: null,
    chips: ["Operaciones", "Logística", "Tours"],
    duties: [
      {
        title: "Gestión operativa",
        desc: "Supervisión general y control de calidad.",
      },
      {
        title: "Coordinación de tours",
        desc: "Planificación de rutas, tiempos y logística.",
      },
      {
        title: "Gestión de equipo",
        desc: "Asignación de guías, motoristas y recursos.",
      },
      {
        title: "Experiencia del cliente",
        desc: "Garantía de estándares en cada recorrido.",
      },
    ],
    photo: "/team/3.jpeg",
  },
  {
    id: "darling",
    name: "Darling Yanes",
    role: "Coordinadora · Logística y Marketing",
    years: null,
    chips: ["Coordinación", "Logística", "Marketing"],
    duties: [
      {
        title: "Coordinación de tours",
        desc: "Planificación de itinerarios y confirmaciones.",
      },
      {
        title: "Logística",
        desc: "Organización de recursos, tiempos y salidas.",
      },
      {
        title: "Marketing y redes",
        desc: "Contenido, comunidad y canales digitales.",
      },
      {
        title: "Atención al cliente",
        desc: "Soporte antes, durante y después del viaje.",
      },
    ],
    photo: "/team/4.jpeg",
  },
  {
    id: "zuleyma",
    name: "Zuleyma Rubio",
    role: "Guía Turística",
    years: null,
    chips: ["Guiado", "Cultura", "Naturaleza"],
    duties: [
      {
        title: "Guiado en ruta",
        desc: "Acompañamiento experto en cada destino.",
      },
      {
        title: "Interpretación cultural",
        desc: "Historia, tradiciones y datos locales.",
      },
      {
        title: "Seguridad del grupo",
        desc: "Cuidado y asistencia durante el recorrido.",
      },
      {
        title: "Experiencia del viajero",
        desc: "Atención cercana que hace memorable el tour.",
      },
    ],
    photo: "/team/5.jpeg",
  },
  {
    id: "german",
    name: "German Argueta",
    role: "Motorista · Traductor y Call Center",
    years: null,
    chips: ["Bilingüe", "Transporte", "Call Center"],
    duties: [
      {
        title: "Conducción turística",
        desc: "Traslados puntuales y seguros en ruta.",
      },
      {
        title: "Traducción en vivo",
        desc: "Comunicación fluida con viajeros internacionales.",
      },
      {
        title: "Atención en Call Center",
        desc: "Soporte telefónico y gestión de reservaciones.",
      },
      {
        title: "Asistencia en ruta",
        desc: "Acompañamiento y orientación bilingüe.",
      },
    ],
    photo: "/team/6.jpeg",
  },
  {
    id: "dj",
    name: "Dj",
    role: "Jefe de Taller · Mantenimiento y Motorista",
    years: null,
    chips: ["Mecánica", "Flota", "Transporte"],
    duties: [
      {
        title: "Jefatura de taller",
        desc: "Diagnóstico y mantenimiento preventivo de la flota.",
      },
      {
        title: "Seguridad vehicular",
        desc: "Revisión mecánica previa a cada salida.",
      },
      {
        title: "Conducción en ruta",
        desc: "Traslados seguros en todo tipo de terreno.",
      },
      {
        title: "Control de unidades",
        desc: "Disponibilidad y óptimo estado de los vehículos.",
      },
    ],
    photo: "/team/7.jpeg",
  },
  {
    id: "gerson",
    name: "Gerson Martínez",
    role: "Motorista · Transporte Turístico",
    years: null,
    chips: ["Transporte", "Rutas", "Puntualidad"],
    duties: [
      {
        title: "Traslados turísticos",
        desc: "Conducción segura hacia todos los destinos.",
      },
      {
        title: "Conocimiento de rutas",
        desc: "Dominio de accesos, tiempos y carreteras locales.",
      },
      {
        title: "Puntualidad",
        desc: "Cumplimiento estricto de itinerarios y recogidas.",
      },
      {
        title: "Atención a bordo",
        desc: "Confort y seguridad durante todo el trayecto.",
      },
    ],
    photo: "/team/8.jpeg",
  },
];

type Step = { title: string; desc: string };

// Cada tarea de la persona es un paso del timeline (se renderizan las 4;
// en móvil solo se ven las 2 primeras y en desktop todas).
function buildSteps(member: Member): Step[] {
  return member.duties.map((duty) => ({
    title: duty.title,
    desc: duty.desc,
  }));
}

/** Pasos visibles en móvil (en desktop, sm+, se ven todos). */
const MOBILE_STEPS = 2;

// Icono distinto por paso del timeline (rotan si hay más pasos que iconos).
const STEP_ICONS = [ShieldCheckIcon, UsersIcon, MapPinIcon, StarIcon];

function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/**
 * Foto del miembro que cubre a sus iniciales. Si no hay foto o falla la
 * carga, devuelve null y quedan visibles las iniciales de atrás.
 * Usar con `key={member.id}` para reiniciar el estado al cambiar de persona.
 */
function MemberPhoto({
  member,
  className,
}: {
  member: Member;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!member.photo || failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={member.photo}
      alt={`Foto de ${member.name}`}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function TeamTimelineSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // Se lee en el estado inicial (no en un efecto) para que con
  // movimiento reducido nunca se llegue a ocultar el panel.
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const transitioning = useRef(false);

  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const cardTextRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLOListElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canPrevThumb, setCanPrevThumb] = useState(false);
  const [canNextThumb, setCanNextThumb] = useState(false);

  const member = MEMBERS[activeIndex];
  const steps = buildSteps(member);

  // Reacciona si la preferencia cambia con la página abierta.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Anillo de la miniatura activa (se desliza con transform).
  const moveRing = (index: number, instant = false) => {
    const button = thumbRefs.current[index];
    const ring = ringRef.current;
    if (!button || !ring) return;
    // Mantiene visible la miniatura activa en el carrusel móvil.
    // Keep the page position fixed; only move the thumbnail carousel.
    const viewport = viewportRef.current;
    if (viewport) {
      viewport.scrollTo({
        left: Math.max(
          0,
          button.offsetLeft - (viewport.clientWidth - button.offsetWidth) / 2,
        ),
        behavior: instant || reduced ? "auto" : "smooth",
      });
    }
    if (instant || reduced) {
      gsap.set(ring, { x: button.offsetLeft, y: button.offsetTop });
    } else {
      gsap.to(ring, {
        x: button.offsetLeft,
        y: button.offsetTop,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  };

  useEffect(() => {
    moveRing(activeIndex, true);
    const onResize = () => moveRing(activeIndex, true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // Cambio de persona: crossfade de foto/texto + redibujo del timeline.
  useEffect(() => {
    if (reduced) return;
    moveRing(activeIndex);
    gsap.fromTo(
      [photoRef.current, cardTextRef.current],
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.1, ease: "power1.out" },
    );
    const steps_ = timelineRef.current?.querySelectorAll("[data-step]");
    const connectors = timelineRef.current?.querySelectorAll("[data-draw]");
    const pops = timelineRef.current?.querySelectorAll("[data-pop]");
    const tl = gsap.timeline();
    if (steps_?.length) {
      tl.fromTo(
        steps_,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.25,
          stagger: 0.04,
          ease: "power2.out",
        },
        0,
      );
    }
    if (connectors?.length) {
      tl.fromTo(
        connectors,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: "top",
          duration: 0.2,
          stagger: 0.04,
          ease: "power2.out",
        },
        0,
      );
    }
    if (pops?.length) {
      tl.fromTo(
        pops,
        { scale: 0.6 },
        { scale: 1, duration: 0.2, stagger: 0.04, ease: "back.out(2)" },
        0,
      );
    }
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, reduced]);

  // Autoplay cada 8s (pausado con hover/foco o movimiento reducido).
  useEffect(() => {
    if (paused || reduced) return;
    const timer = window.setTimeout(() => {
      select((activeIndex + 1) % MEMBERS.length);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, paused, reduced]);

  const focusThumb = (index: number) => {
    thumbRefs.current[index]?.focus();
  };

  // Carrusel móvil: la ventana muestra 3 miniaturas y las flechas
  // desplazan de una en una (en desktop se ven todas, sin flechas).
  const updateThumbNav = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    setCanPrevThumb(viewport.scrollLeft > 4);
    setCanNextThumb(
      viewport.scrollLeft < viewport.scrollWidth - viewport.clientWidth - 4,
    );
  };

  const scrollThumbs = (direction: 1 | -1) => {
    const viewport = viewportRef.current;
    const thumb = thumbRefs.current[0];
    if (!viewport || !thumb) return;
    viewport.scrollBy({
      left: direction * (thumb.offsetWidth + 8),
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    updateThumbNav();
    viewport.addEventListener("scroll", updateThumbNav, { passive: true });
    window.addEventListener("resize", updateThumbNav);
    return () => {
      viewport.removeEventListener("scroll", updateThumbNav);
      window.removeEventListener("resize", updateThumbNav);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = (index: number) => {
    const next = ((index % MEMBERS.length) + MEMBERS.length) % MEMBERS.length;
    if (next === activeIndex || transitioning.current) return;
    if (reduced) {
      setActiveIndex(next);
      return;
    }
    // Mitad del crossfade: funde la foto/texto actual; al completar se
    // cambia la persona y el efecto de arriba hace el fade-in + timeline.
    transitioning.current = true;
    gsap.to([photoRef.current, cardTextRef.current], {
      opacity: 0,
      y: 8,
      duration: 0.1,
      ease: "power1.in",
      overwrite: true,
      onComplete: () => {
        transitioning.current = false;
        setActiveIndex(next);
      },
    });
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setPaused(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="equipo-selector-titulo"
      className="py-14 sm:py-28"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={handleBlur}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 max-w-2xl text-start sm:mb-10">
          <p className="pill-negro">Nuestro equipo</p>
          <h2
            id="equipo-selector-titulo"
            className="mt-4 text-4xl font-light leading-[1.05] tracking-[-0.02em] text-neutral-900 sm:text-[56px]"
          >
            Las personas detrás de tu viaje.
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-500">
            Guías locales y expertos en viajes que convierten cada tour en
            una experiencia inolvidable.
          </p>
        </div>
        <div className="rounded-[24px] p-3 sm:rounded-[32px] sm:p-4">
          <div aria-live="polite" className="grid gap-3 sm:gap-4 lg:grid-cols-2">
            {/* Columna izquierda: foto + tarjeta + miniaturas */}
            <div>
              <div className="relative w-full sm:max-w-[440px]">
                <div
                  ref={photoRef}
                  className="relative aspect-square overflow-hidden rounded-[24px] bg-[#e3edef]"
                >
                  <div className="grid h-full w-full place-items-center">
                    <span
                      aria-hidden="true"
                      className="text-7xl font-light text-neutral-400"
                    >
                      {initialsOf(member.name)}
                    </span>
                  </div>
                  <MemberPhoto
                    key={member.id}
                    member={member}
                    className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
                  />
                </div>

                {/* Tarjeta flotante glass */}
                <div className="absolute inset-x-2.5 bottom-2.5 rounded-2xl bg-white/70 p-3 shadow-sm backdrop-blur-[16px] sm:inset-x-3 sm:bottom-3 sm:rounded-[20px] sm:p-4">
                  <div ref={cardTextRef}>
                    <h3 className="text-base font-bold text-neutral-900 sm:text-lg">
                      {member.name}
                      {member.nickname && (
                        <span className="font-light text-neutral-500">
                          {" "}
                          “{member.nickname}”
                        </span>
                      )}
                    </h3>
                    <p className="mt-0.5 text-xs text-neutral-500 sm:text-[13px]">
                      {member.role}
                      {member.years !== null && ` · ${member.years} años`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Miniaturas: en móvil se ven 3 con flechas; en desktop todas */}
              <div className="mt-4 flex items-center justify-center gap-3 sm:block sm:max-w-[440px]">
                <button
                  type="button"
                  onClick={() => scrollThumbs(-1)}
                  disabled={!canPrevThumb}
                  aria-label="Ver miniaturas anteriores"
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-neutral-900/15 bg-white text-neutral-900 shadow-sm transition disabled:opacity-30 sm:hidden"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>
                <div
                  role="group"
                  aria-label="Elegir miembro del equipo"
                  ref={viewportRef}
                  className="relative flex w-[132px] shrink-0 snap-x gap-2 overflow-x-auto p-1 [scrollbar-width:none] sm:w-full sm:flex-wrap sm:gap-3 sm:overflow-visible sm:p-0 [&::-webkit-scrollbar]:hidden"
                  onKeyDown={(event) => {
                    if (event.key === "ArrowRight") {
                      event.preventDefault();
                      const next = (activeIndex + 1) % MEMBERS.length;
                      select(next);
                      focusThumb(next);
                    } else if (event.key === "ArrowLeft") {
                      event.preventDefault();
                      const next =
                        (activeIndex - 1 + MEMBERS.length) % MEMBERS.length;
                      select(next);
                      focusThumb(next);
                    } else if (event.key === "Home") {
                      event.preventDefault();
                      select(0);
                      focusThumb(0);
                    } else if (event.key === "End") {
                      event.preventDefault();
                      select(MEMBERS.length - 1);
                      focusThumb(MEMBERS.length - 1);
                    }
                  }}
                >
                  <span
                    ref={ringRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 size-9 rounded-full ring-2 ring-neutral-900 ring-offset-2 ring-offset-[#F3F3F3] sm:size-10"
                  />
                  {MEMBERS.map((item, index) => (
                    <button
                      key={item.id}
                      ref={(node) => {
                        thumbRefs.current[index] = node;
                      }}
                      type="button"
                      onClick={() => select(index)}
                      aria-label={`Ver a ${item.name}`}
                      aria-pressed={index === activeIndex}
                      tabIndex={index === activeIndex ? 0 : -1}
                      className="relative grid size-9 shrink-0 snap-start place-items-center overflow-hidden rounded-full bg-neutral-200 text-xs font-bold text-neutral-500 motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[1.08] sm:size-10"
                    >
                      {initialsOf(item.name)}
                      <MemberPhoto
                        key={item.id}
                        member={item}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => scrollThumbs(1)}
                  disabled={!canNextThumb}
                  aria-label="Ver miniaturas siguientes"
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-neutral-900/15 bg-white text-neutral-900 shadow-sm transition disabled:opacity-30 sm:hidden"
                >
                  <ChevronRightIcon className="size-4" />
                </button>
              </div>
            </div>

            {/* Columna derecha: timeline con las tareas de la persona */}
            <div className="rounded-[24px] bg-white p-5 sm:p-8">
              <p className="text-sm font-semibold text-neutral-900 sm:text-base">
                Desempeño y cargo dentro de la empresa
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {member.chips.map((chip) => (
                  <li
                    key={chip}
                    className="rounded-full bg-[#E9E9EB] px-3 py-1 text-xs text-neutral-600 sm:text-[13px]"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
              <div className="mt-4 border-t border-neutral-100" />

              <ol ref={timelineRef} className="mt-5 sm:mt-6">
                {steps.map((step, index) => {
                  const isLast = index === steps.length - 1;
                  // En móvil el último paso visible es el segundo.
                  const isLastMobile = index === MOBILE_STEPS - 1;
                  const StepIcon = STEP_ICONS[index % STEP_ICONS.length];
                  return (
                    <li
                      key={step.title}
                      data-step
                      className={`relative gap-3 sm:gap-4 ${
                        index < MOBILE_STEPS ? "flex" : "hidden sm:flex"
                      } ${isLast ? "" : isLastMobile ? "sm:pb-8" : "pb-6 sm:pb-8"}`}
                    >
                      {/* Riel: círculo + conector */}
                      <span className="relative flex w-8 shrink-0 justify-center">
                        <span
                          data-pop
                          className={`grid size-8 place-items-center rounded-full ${
                            index === 0
                              ? "bg-neutral-900 text-white"
                              : "bg-neutral-100 text-neutral-900"
                          }`}
                        >
                          <StepIcon className="size-4" />
                        </span>
                        {!isLast && (
                          <span
                            data-draw
                            aria-hidden="true"
                            className={`absolute left-1/2 top-8 h-[calc(100%-2rem)] w-[2px] origin-top -translate-x-1/2 bg-neutral-200 ${
                              isLastMobile ? "hidden sm:block" : ""
                            }`}
                          />
                        )}
                      </span>

                      {/* Contenido */}
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-semibold leading-snug text-neutral-900 sm:text-[18px]">
                          {step.title}
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-neutral-500 sm:text-[15px]">
                          {step.desc}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

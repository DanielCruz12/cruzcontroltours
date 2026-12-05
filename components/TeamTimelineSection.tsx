/* eslint-disable react-hooks/immutability */
"use client";

import { useEffect, useRef, useState } from "react";
import type { FocusEvent } from "react";
import gsap from "gsap";
import { CheckIcon } from "./icons";

const AUTOPLAY_MS = 8_000;

// Miembros reales del equipo. Fotos y años pendientes: cuando se agreguen,
// pasar `photo` (URL propia) y `years` en cada miembro.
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
    id: "tony",
    name: "Tony",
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
    photo: null,
  },
  {
    id: "monica",
    name: "Mónica",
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
    photo: null,
  },
  {
    id: "sofia",
    name: "Sofía",
    role: "Coordinadora de Tours · Redes Sociales y Atención al Cliente",
    years: null,
    chips: ["Atención al cliente", "Redes sociales", "Tours"],
    duties: [
      {
        title: "Servicio al cliente",
        desc: "Asistencia personalizada antes, durante y después del tour.",
      },
      {
        title: "Coordinación de reservas",
        desc: "Gestión de itinerarios y confirmaciones.",
      },
      {
        title: "Redes sociales",
        desc: "Manejo de comunidad, contenido y canales digitales.",
      },
      {
        title: "Seguimiento",
        desc: "Resolución de consultas y soporte continuo al viajero.",
      },
    ],
    photo: null,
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
    photo: null,
  },
  {
    id: "g",
    name: "G",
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
    photo: null,
  },
  {
    id: "gerson",
    name: "Gerson",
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
    photo: null,
  },
];

type Step = { title: string; desc: string };

// Cada tarea de la persona es un paso del timeline.
function buildSteps(member: Member): Step[] {
  return member.duties.map((duty) => ({
    title: duty.title,
    desc: duty.desc,
  }));
}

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
    if (instant || reduced) {
      gsap.set(ring, { x: button.offsetLeft });
    } else {
      gsap.to(ring, {
        x: button.offsetLeft,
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
              <div className="relative">
                <div
                  ref={photoRef}
                  className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-[#e3edef]"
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
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>

                {/* Tarjeta flotante glass */}
                <div className="absolute inset-x-3 bottom-3 rounded-[20px] bg-white/70 p-4 shadow-sm backdrop-blur-[16px] sm:inset-x-4 sm:bottom-4 sm:rounded-[24px] sm:p-5">
                  <div ref={cardTextRef}>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl font-bold text-neutral-900 sm:text-2xl">
                        {member.name}
                        {member.nickname && (
                          <span className="font-light text-neutral-500">
                            {" "}
                            “{member.nickname}”
                          </span>
                        )}
                      </h3>
                      <p className="flex shrink-0 items-center gap-1.5 rounded-full bg-white py-1.5 pl-1.5 pr-2.5 text-xs font-medium text-neutral-900 shadow-sm sm:pr-3 sm:text-[13px]">
                        <span className="grid size-5 place-items-center rounded-full bg-neutral-900 text-white">
                          <CheckIcon className="size-3" />
                        </span>
                        Verificado
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-neutral-500 sm:text-[15px]">
                      {member.role} ·{" "}
                      {member.years === null
                        ? "trayectoria por confirmar"
                        : `${member.years} años`}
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
                  </div>
                </div>
              </div>

              {/* Miniaturas */}
              <div
                role="group"
                aria-label="Elegir miembro del equipo"
                className="relative mt-4 flex gap-2 sm:gap-3"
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
                  className="pointer-events-none absolute left-0 top-0 size-10 rounded-full ring-2 ring-neutral-900 ring-offset-2 ring-offset-[#F3F3F3] sm:size-12"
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
                    className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-neutral-200 text-sm font-bold text-neutral-500 motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[1.08] sm:size-12"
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
            </div>

            {/* Columna derecha: timeline con las tareas de la persona */}
            <div className="rounded-[24px] bg-white p-5 sm:p-8">
              <p className="text-sm font-semibold text-neutral-900 sm:text-base">
                Desempeño y cargo dentro de la empresa
              </p>
              <div className="mt-4 border-t border-neutral-100" />

              <ol ref={timelineRef} className="mt-5 sm:mt-6">
                {steps.map((step, index) => {
                  const isLast = index === steps.length - 1;
                  return (
                    <li
                      key={step.title}
                      data-step
                      className={`relative flex gap-3 sm:gap-4 ${isLast ? "" : "pb-6 sm:pb-8"}`}
                    >
                      {/* Riel: círculo + conector */}
                      <span className="relative flex w-8 shrink-0 justify-center">
                        <span
                          data-pop
                          className="grid size-8 place-items-center rounded-full bg-neutral-900 text-white"
                        >
                          <CheckIcon className="size-4" />
                        </span>
                        {!isLast && (
                          <span
                            data-draw
                            aria-hidden="true"
                            className="absolute left-1/2 top-8 h-[calc(100%-2rem)] w-[2px] origin-top -translate-x-1/2 bg-neutral-200"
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

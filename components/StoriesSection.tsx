"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const STORIES = [
  { name: "Bienvenidos", src: "/team/welcome.mp4" },
  { name: "Rutas únicas", src: "/videos/1.mp4" },
  { name: "Momentos de viaje", src: "/videos/2.mp4" },
];

function StoryCard({ name, src, index }: (typeof STORIES)[number] & { index: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [interacted, setInteracted] = useState(false);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    setInteracted(true);
    if (!interacted || video.paused) {
      video.muted = false;
      void video.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  return (
    <article className="w-[68vw] max-w-[280px] shrink-0 snap-start">
      <div className="rounded-[30px] bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] p-[3px] shadow-lg shadow-neutral-900/10">
        <div className="group relative aspect-[9/16] overflow-hidden rounded-[27px] bg-neutral-900">
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src={src}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            aria-label={`Historia de Cruz Control Tours: ${name}`}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25" />
          <div className="absolute inset-x-3 top-3 flex gap-1" aria-hidden="true">
            {STORIES.map((item) => (
              <span key={item.src} className="h-0.5 flex-1 rounded-full bg-white/70" />
            ))}
          </div>
          <div className="absolute inset-x-4 top-8 flex items-center gap-2 text-white">
            <span className="grid size-9 place-items-center overflow-hidden rounded-full border border-white/80 bg-black p-1">
              <Image
                src="/logocruztours.png"
                alt=""
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-xs font-semibold">cruzcontroltours</span>
          </div>
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={playing ? `Pausar ${name}` : `Reproducir ${name} con sonido`}
            aria-pressed={playing}
            className={`absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-black/40 text-white shadow-lg backdrop-blur-sm transition hover:scale-105 hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${interacted && playing ? "opacity-0 hover:opacity-100 group-hover:opacity-100" : "opacity-100"}`}
          >
            {!playing ? (
              <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 size-6" aria-hidden="true">
                <path d="M8 5.8c0-.8.9-1.3 1.6-.9l9.2 5.2a2.2 2.2 0 0 1 0 3.8l-9.2 5.2A1.1 1.1 0 0 1 8 18.2V5.8Z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" className="size-6" aria-hidden="true">
                <path d="M7 5h4v14H7zM15 5h4v14h-4z" />
              </svg>
            )}
          </button>
          <p className="absolute inset-x-4 bottom-5 text-lg font-semibold text-white drop-shadow">
            {name}
          </p>
        </div>
      </div>
      <p className="mt-3 text-center text-sm font-medium text-neutral-700">
        {name}
      </p>
      <span className="sr-only">Historia {index + 1} de {STORIES.length}</span>
    </article>
  );
}

export default function StoriesSection() {
  return (
    <section
      aria-labelledby="stories-titulo"
      className="w-full max-w-full contain-paint overflow-hidden bg-[#f7f9fb] px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto w-full min-w-0 max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-deep">
              En movimiento
            </p>
            <h2
              id="stories-titulo"
              className="mt-2 text-3xl font-light tracking-tight text-neutral-950 sm:text-5xl"
            >
              Historias del camino
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-500 sm:text-base">
              Un vistazo a los lugares y momentos que hacen especial cada tour.
            </p>
          </div>
        </div>

        <div className="flex w-full min-w-0 max-w-full snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-4 sm:gap-7">
          {STORIES.map((story, index) => (
            <StoryCard key={story.src} {...story} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

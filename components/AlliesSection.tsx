import Image from "next/image";

const ALLIES = [
  {
    name: "CASATUR",
    src: "/aliados/1.png",
    alt: "CASATUR, Cámara Salvadoreña de Turismo, 45 aniversario",
  },
  {
    name: "Gobierno de El Salvador",
    src: "/aliados/2.png",
    alt: "Escudo de El Salvador rodeado de estrellas",
  },
  {
    name: "BN Enterprise",
    src: "/aliados/3.png",
    alt: "BN Enterprise, sello circular rojo",
  },
  {
    name: "Tito's Hope",
    src: "/aliados/4.png",
    alt: "Tito's Hope, bienestar animal en El Salvador",
  },
];

// Con pocos aliados, cada mitad repite el set para que la pista sea lo
// bastante ancha y el loop de -50% no deje huecos en pantallas grandes.
const REPEAT = 3;
const TRACK = Array.from({ length: REPEAT }, () => ALLIES).flat();

function LogoList({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className={`flex items-center gap-20 pr-20 sm:gap-28 sm:pr-28 lg:gap-36 lg:pr-36 ${
        hidden ? "motion-reduce:hidden" : ""
      }`}
    >
      {TRACK.map((ally, index) => (
        <li
          key={`${ally.name}-${index}`}
          className="flex shrink-0 items-center opacity-70 grayscale transition-all duration-200 hover:opacity-100 hover:grayscale-0"
        >
          <Image
            src={ally.src}
            alt={ally.alt}
            width={200}
            height={200}
            className="h-20 w-auto object-contain sm:h-24"
            sizes="200px"
          />
        </li>
      ))}
    </ul>
  );
}

export default function AlliesSection() {
  return (
    <section aria-label="Nuestros aliados" className="bg-white py-8">
      <div
        className="overflow-hidden"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
          maskImage:
            "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
        }}
      >
        <div className="flex w-max motion-safe:animate-[marquee-x_60s_linear_infinite] motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:justify-center">
          <LogoList />
          <LogoList hidden />
        </div>
      </div>
    </section>
  );
}

/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { selectCartCount } from "@/lib/store/cartSlice";
import { useAppSelector } from "@/lib/store/hooks";
import {
  CartIcon,
  CheckIcon,
  ChevronDownIcon,
  FlagSV,
  FlagUS,
  MenuIcon,
  XIcon,
} from "./icons";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/#tours", label: "Destinos" },
  { href: "/tours", label: "Tours" },
  { href: "/cars", label: "Vehículos" },
  { href: "/galeria", label: "Galería" },
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
];

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Encoge el navbar (y el logo) cuando la página hace scroll.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const langRef = useRef<HTMLDivElement>(null);
  const cartCount = useAppSelector(selectCartCount);

  // Bloquea el scroll del fondo mientras el sidebar está abierto.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setLangOpen(false);
      }
    };
    const onMouseDown = (event: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  const isActive = (href: string) => href === pathname;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b border-black/10 bg-[#3a80cf] shadow-md transition-shadow duration-300 ${scrolled ? "shadow-lg" : ""}`}
      >
        <div className={`relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 transition-[height] duration-300 ease-out sm:gap-4 sm:px-6 ${scrolled ? "h-12 lg:h-14" : "h-24 lg:h-28"}`}>
          {/* Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5"
            aria-label="Cruz Control Tours — Inicio"
            onClick={() => setMenuOpen(false)}
          >
            <img
              className={`rounded-full object-cover p-1 transition-[width,height] duration-300 ease-out ${scrolled ? "size-10 lg:size-12" : "size-24 lg:size-28"}`}
              src="/logocruztours.png"
              alt="Cruz Control Tours"
            />
          </Link>

          {/* Navegación desktop */}
          <nav aria-label="Navegación principal" className="hidden lg:block">
            <ul className="flex items-center gap-6 xl:gap-8">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`relative text-[13px] font-semibold transition-colors ${isActive(link.href)
                      ? "text-white after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-white"
                      : "text-white/85 hover:text-white"
                      }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Acciones */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Selector de idioma */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangOpen((open) => !open)}
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                aria-label="Cambiar idioma"
                className="flex items-center gap-1.5 rounded-full px-2 py-1.5 text-[13px] font-semibold text-white/90 transition-colors hover:bg-white/15 hover:text-white sm:px-2.5"
              >
                <FlagSV className="w-5 rounded-[3px] shadow-sm ring-1 ring-charcoal/10" />
                <span className="hidden sm:inline">ES</span>
                <ChevronDownIcon
                  className={`size-3.5 transition-transform ${langOpen ? "rotate-180" : ""}`}
                />
              </button>
              {langOpen && (
                <ul
                  role="listbox"
                  aria-label="Idioma"
                  className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-black/10 bg-white p-1.5 shadow-xl"
                >
                  <li
                    role="option"
                    aria-selected="true"
                    className="flex items-center gap-2.5 rounded-lg bg-white px-3 py-2.5 text-sm font-semibold text-ink"
                  >
                    <FlagSV className="w-5 rounded-[3px]" />
                    Español
                    <CheckIcon className="ml-auto size-4 text-sky-deep" />
                  </li>
                  <li
                    role="option"
                    aria-selected="false"
                    aria-disabled="true"
                    title="Disponible próximamente"
                    className="mt-1 flex cursor-not-allowed items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-ink/40"
                  >
                    <FlagUS className="w-5 rounded-[3px] opacity-60" />
                    English
                    <span className="ml-auto text-[10px] font-bold uppercase tracking-wide">
                      Pronto
                    </span>
                  </li>
                </ul>
              )}
            </div>

            {/* Carrito */}
            <Link
              href="/carrito"
              aria-label={
                cartCount > 0
                  ? `Carrito de compras, ${cartCount} artículos`
                  : "Carrito de compras"
              }
              className="relative grid size-9 place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-white"
            >
              <CartIcon className="size-5" />
              {cartCount > 0 && (
                <span
                  key={cartCount}
                  className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-sky-deep text-[11px] font-extrabold text-white ring-1 ring-white/60 motion-safe:animate-[cart-pop_400ms_ease-out]"
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Menú móvil */}
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="menu-movil"
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              className="grid size-9 place-items-center rounded-full text-white transition-colors hover:bg-white/15 lg:hidden"
            >
              {menuOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar móvil. Vive FUERA del <header> para que el panel fijo
          cubra toda la pantalla. Siempre está montado para animar la
          entrada y la salida. */}
      <div className="lg:hidden" inert={!menuOpen}>
        {/* Velo oscuro que se funde detrás del panel */}
        <div
          onClick={() => setMenuOpen(false)}
          className={`fixed inset-0 z-40 bg-charcoal/40 backdrop-blur-sm transition-opacity duration-300 ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
        />

        {/* Panel lateral: se desliza desde la derecha */}
        <aside
          id="menu-movil"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          className={`fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col border-l border-white/20 bg-[#3a80cf] shadow-2xl transition-transform duration-300 ease-out ${menuOpen ? "translate-x-0" : "translate-x-full"
            }`}
        >
          {/* Cabecera del panel: logo y cierre */}
          <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              aria-label="Cruz Control Tours — Inicio"
              className="flex shrink-0 items-center"
            >
              <img
                className="h-14 w-auto drop-shadow-sm"
                src="/logocruztours.png"
                alt="Cruz Control Tours"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Cerrar menú"
              className="grid size-9 place-items-center rounded-full text-white transition-colors hover:bg-white/15"
            >
              <XIcon className="size-5" />
            </button>
          </div>

          {/* Enlaces */}
          <nav aria-label="Navegación móvil" className="flex-1 overflow-y-auto px-3 py-4">
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${isActive(link.href)
                      ? "bg-white text-[#3a80cf]"
                      : "text-white/85 hover:bg-white/15 hover:text-white"
                      }`}
                  >
                    {link.label}
                    <ChevronDownIcon className="size-4 -rotate-90 text-white/60" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/carrito"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex items-center justify-between rounded-xl bg-white px-3 py-3 text-sm font-semibold text-[#3a80cf]"
            >
              Carrito{cartCount > 0 ? ` (${cartCount})` : ""}
              <CartIcon className="size-4" />
            </Link>
          </nav>

          {/* Pie del panel */}
          <p className="flex items-center gap-2 border-t border-white/15 px-5 py-4 text-xs font-semibold text-white/70">
            <FlagSV className="w-4 rounded-[2px] ring-1 ring-charcoal/10" />
            Español · El Salvador
          </p>
        </aside>
      </div>
    </>
  );
}

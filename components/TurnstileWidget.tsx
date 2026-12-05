"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  isTurnstileConfigured,
  loadTurnstileScript,
  registerTurnstileExecutor,
} from "@/lib/turnstile";

const EXECUTE_TIMEOUT_MS = 15000;
const RENDER_WAIT_MS = 10000;

/**
 * Widget de Cloudflare Turnstile (contenedor visible, render único).
 * El modo (invisible/managed) lo define el tipo de widget en el dashboard;
 * si Cloudflare pide interacción, el challenge se muestra aquí.
 */
export default function TurnstileWidget() {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const pendingRef = useRef<((token: string | null) => void) | null>(null);
  const inFlightRef = useRef<Promise<string | null> | null>(null);

  // Render único con guard contra el doble montaje de StrictMode: el flag
  // cancelled evita que el montaje descartado registre un widget.
  useEffect(() => {
    if (!isTurnstileConfigured()) return;
    let cancelled = false;
    (async () => {
      try {
        await loadTurnstileScript();
      } catch {
        return;
      }
      if (cancelled) return;
      const api = window.turnstile;
      if (!api || !containerRef.current || widgetIdRef.current) return;
      const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY as string;
      try {
        widgetIdRef.current = api.render(containerRef.current, {
          sitekey: siteKey,
          callback: (token: string) => pendingRef.current?.(token),
          "error-callback": () => pendingRef.current?.(null),
          "expired-callback": () => pendingRef.current?.(null),
        });
      } catch {
        widgetIdRef.current = null;
      }
    })();
    return () => {
      cancelled = true;
      pendingRef.current = null;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // noop
        }
        widgetIdRef.current = null;
      }
    };
  }, []);

  const runOnce = useCallback(async (): Promise<string | null> => {
    // Espera a que el widget exista (script/render asíncronos).
    const start = Date.now();
    while (!widgetIdRef.current && Date.now() - start < RENDER_WAIT_MS) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    const api = window.turnstile;
    const id = widgetIdRef.current;
    if (!api || !id) return null;
    return new Promise<string | null>((resolve) => {
      let settled = false;
      const finish = (token: string | null) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (pendingRef.current === finish) pendingRef.current = null;
        resolve(token);
      };
      pendingRef.current = finish;
      const timer = window.setTimeout(() => finish(null), EXECUTE_TIMEOUT_MS);
      try {
        api.reset(id);
        api.execute(id);
      } catch {
        finish(null);
      }
    });
  }, []);

  // Nunca dos execute() a la vez: las llamadas concurrentes comparten la
  // ejecución en curso en vez de lanzar otra.
  const execute = useCallback((): Promise<string | null> => {
    if (!inFlightRef.current) {
      inFlightRef.current = runOnce().finally(() => {
        inFlightRef.current = null;
      });
    }
    return inFlightRef.current;
  }, [runOnce]);

  useEffect(() => {
    registerTurnstileExecutor(execute);
    return () => registerTurnstileExecutor(null);
  }, [execute]);

  if (!isTurnstileConfigured()) return null;

  return (
    <div
      ref={containerRef}
      aria-label="Verificación de seguridad"
      className="flex min-h-0 justify-center"
    />
  );
}

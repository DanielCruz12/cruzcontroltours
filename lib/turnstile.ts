// Cloudflare Turnstile para acciones verificadas (generate, contacto, cotizar).
//
// - El widget vive en <TurnstileWidget /> (visible, render único) y se
//   registra aquí para ejecutar bajo demanda.
// - El modo (invisible/managed) lo define el tipo de widget en el dashboard.
// - Sin NEXT_PUBLIC_TURNSTILE_SITE_KEY no hace nada (desarrollo).

export type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      size?: "normal" | "flexible" | "compact";
      callback: (token: string) => void;
      "error-callback"?: () => void;
      "expired-callback"?: () => void;
    },
  ) => string;
  execute: (widgetId: string) => void;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptLoading: Promise<void> | null = null;

export function isTurnstileConfigured(): boolean {
  return !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
}

export function loadTurnstileScript(): Promise<void> {
  if (typeof window === "undefined")
    return Promise.reject(new Error("no window"));
  if (window.turnstile) return Promise.resolve();
  if (!scriptLoading) {
    scriptLoading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptLoading = null;
        reject(new Error("turnstile script"));
      };
      document.head.appendChild(script);
    });
  }
  return scriptLoading;
}

export type TurnstileExecutor = () => Promise<string | null>;

let executor: TurnstileExecutor | null = null;

/** El componente registra su execute al montar y lo retira al desmontar. */
export function registerTurnstileExecutor(fn: TurnstileExecutor | null) {
  executor = fn;
}

/** Token del widget registrado (o null si no hay widget/config). */
export async function getTurnstileToken(): Promise<string | null> {
  if (!isTurnstileConfigured() || !executor) return null;
  try {
    return await executor();
  } catch {
    return null;
  }
}

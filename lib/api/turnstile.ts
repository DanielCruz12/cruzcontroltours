// Verificación de humanidad para flujos sin backend propio (cotizador).
// Responde el oráculo POST /turnstile/verify.

import { apiFetch } from "./client";

export async function verifyTurnstileToken(token: string): Promise<boolean> {
  try {
    const result = await apiFetch<{ verified: boolean }>("/turnstile/verify", {
      method: "POST",
      body: { token },
    });
    return result.verified === true;
  } catch {
    return false;
  }
}

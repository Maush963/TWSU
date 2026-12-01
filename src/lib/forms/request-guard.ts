/** Tamaño máximo del cuerpo de una suscripción: un correo y dos campos pequeños caben de sobra. */
export const MAX_BODY_BYTES = 2048;

/**
 * El envío debe venir de nuestra propia página: si trae `Origin`, su host debe ser el del sitio.
 * Los navegadores siempre lo mandan en un POST, así que bloquea envíos desde otros sitios.
 */
export function isSameOrigin(headers: Pick<Headers, "get">): boolean {
  const origin = headers.get("origin");
  if (!origin) return true;
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  try {
    return host !== null && new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function isJson(headers: Pick<Headers, "get">): boolean {
  return (headers.get("content-type") ?? "").toLowerCase().startsWith("application/json");
}

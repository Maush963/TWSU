// Conversión del sitio: una suscripción enviada con éxito. Cada servicio tiene su nombre de evento estándar.
// Si un servicio no está cargado (sin identificador), su llamada simplemente no existe y no pasa nada.

type Call = (...args: unknown[]) => void;

interface TrackingWindow {
  gtag?: Call;
  fbq?: Call;
  ttq?: { track?: Call };
  dataLayer?: unknown[];
}

export function trackSubscribe(target: TrackingWindow = window as unknown as TrackingWindow): void {
  try {
    // Google Analytics 4 / Ads por gtag.
    target.gtag?.("event", "generate_lead", { method: "newsletter" });
    // Tag Manager: evento para usar como disparador de una etiqueta.
    target.dataLayer?.push({ event: "newsletter_subscribe" });
    // Meta Pixel: evento estándar Lead.
    target.fbq?.("track", "Lead");
    // TikTok Pixel: evento estándar SubmitForm.
    target.ttq?.track?.("SubmitForm");
  } catch {
    // La medición nunca debe romper la suscripción.
  }
}

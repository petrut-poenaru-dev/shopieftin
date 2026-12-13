/**
 * Comenzile se fac (deocamdată) doar pe WhatsApp.
 * Schimbă numărul aici și se actualizează peste tot în site.
 */
export const WHATSAPP_NUMBER = '40757600008';
export const PHONE_DISPLAY = '0757 600 008';
export const PHONE_TEL = '+40757600008';

/** Link wa.me care deschide conversația cu mesajul precompletat. */
export function whatsappUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

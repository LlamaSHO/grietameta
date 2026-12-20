/* Idiomas de la web (vue-i18n, Composition API).
   De momento se traduce el armazón: nav, menús, barras de cada juego, buscador
   y pie. El contenido de las guías sigue en español; cuando se traduzca, cada
   juego tendrá sus mensajes aparte y se cargarán al entrar en él.
   El idioma se guarda en localStorage (gm-lang). Por defecto, español: si se
   detectase el del navegador, un visitante en inglés vería el nav en inglés y
   las guías en español. */

import { createI18n } from "vue-i18n";
import es from "./es.js";
import en from "./en.js";

export const LOCALES = [
  { code: "es", short: "ES", label: "Español" },
  { code: "en", short: "EN", label: "English" },
];

const KEY = "gm-lang";
const codes = LOCALES.map((l) => l.code);

function initialLocale() {
  try {
    const saved = localStorage.getItem(KEY);
    if (codes.includes(saved)) return saved;
  } catch {
    /* sin localStorage (modo privado estricto): español */
  }
  return "es";
}

export const i18n = createI18n({
  legacy: false,
  locale: initialLocale(),
  fallbackLocale: "es",
  messages: { es, en },
  missingWarn: false,
  fallbackWarn: false,
});

document.documentElement.lang = i18n.global.locale.value;

export function setLocale(code) {
  if (!codes.includes(code)) return;
  i18n.global.locale.value = code;
  document.documentElement.lang = code;
  try {
    localStorage.setItem(KEY, code);
  } catch {
    /* no se puede guardar: dura hasta recargar */
  }
}

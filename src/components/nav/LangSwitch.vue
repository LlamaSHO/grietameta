<template>
  <!-- Selector de idioma del nav (ES · EN). Cambia el armazón de la web al
       momento y lo recuerda en este navegador (src/i18n). -->
  <div class="lang" role="group" :aria-label="$t('lang.label')">
    <button
      v-for="l in LOCALES"
      :key="l.code"
      type="button"
      class="lang-b"
      :class="{ on: locale === l.code }"
      :aria-pressed="locale === l.code"
      :lang="l.code"
      :title="l.label"
      @click="setLocale(l.code)"
    >
      {{ l.short }}
    </button>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";
import { LOCALES, setLocale } from "@/i18n";

const { locale } = useI18n();
</script>

<style scoped>
.lang {
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 3px;
  gap: 2px;
  border-radius: 11px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.03);
}
.lang-b {
  min-width: 36px;
  height: 32px;
  padding: 0 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--ink-mute, #8f98a5);
  font: 600 12.5px/1 inherit;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.lang-b:hover {
  color: var(--ink, #eef1f6);
}
.lang-b.on {
  background: rgba(255, 255, 255, 0.1);
  color: var(--ink, #eef1f6);
}
.lang-b:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 1px;
}
</style>

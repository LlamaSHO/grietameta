<template>
  <span v-if="status === 'building'" class="g-badge g-soon">{{ $t("status.building") }}</span>
  <span v-else-if="status === 'soon'" class="g-badge g-soon">{{ $t("status.soon") }}</span>
  <span v-else-if="status === 'new'" class="g-badge g-live">{{ $t("status.new") }}</span>
  <span v-else class="g-badge g-live">{{ $t("status.live") }}</span>
</template>

<script setup>
defineProps({ status: { type: String, default: "live" } });
</script>

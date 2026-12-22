<template>
  <section v-if="project" class="sensor-description">
    <span class="sensor-description__title">{{ $t("sensorpopup.descriptionTitle") }}</span>
    <p class="sensor-description__line">
      {{ $t("sensorpopup.infosensorproject") }}:
      <a :href="project.link" rel="noopener" target="_blank">{{ project.name }}</a>
    </p>
  </section>
</template>

<script setup>
/**
 * What sensors.social knows about a sensor beyond its data, kept in our config (pinned_sensors):
 * for now a local community project that republishes it. Hidden unless the config has something.
 * Owner-written descriptions come from the sensor profile (SensorProfile) instead.
 */
import { computed } from "vue";
import { sensorPin } from "@/utils/sensorPins";

const props = defineProps({ sensorId: { type: String, default: "" } });

const project = computed(() => {
  const p = props.sensorId ? sensorPin(props.sensorId)?.project : null;
  return p?.link && p?.name ? p : null;
});
</script>

<style scoped>
.sensor-description {
  margin: calc(var(--gap) * 0.5) 0 0;
  border: 1px solid var(--color-light-gray, #e3e3e3);
  border-radius: 12px;
  padding: 10px 12px;
  display: grid;
  gap: 4px;
}
.sensor-description__title {
  font-weight: 700;
  font-size: 0.9em;
}
.sensor-description__line {
  margin: 0;
}
</style>

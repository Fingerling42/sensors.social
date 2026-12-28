<template>
  <section v-if="project || mesh" class="sensor-description">
    <span class="sensor-description__title">{{ $t("sensorpopup.descriptionTitle") }}</span>
    <p v-if="mesh" class="sensor-description__line">
      <a :href="mesh.link" rel="noopener" target="_blank">{{ mesh.poweredBy }}</a>
      <small class="sensor-description__tm"
        >Meshtastic® is a registered trademark of Meshtastic LLC.</small
      >
    </p>
    <p v-if="project" class="sensor-description__line">
      {{ $t("sensorpopup.infosensorproject") }}:
      <a :href="project.link" rel="noopener" target="_blank">{{ project.name }}</a
      ><template v-if="note"> — {{ note }}</template>
    </p>
  </section>
</template>

<script setup>
/**
 * What sensors.social knows about a sensor beyond its data, kept in our config (pinned_sensors):
 * a local community project that republishes it, and "Meshtastic Powered" for a sensor that reaches
 * us over a Meshtastic mesh (text only, no logo: Sergei, 28.12). Hidden unless the config has something.
 * Owner-written descriptions come from the sensor profile (SensorProfile) instead.
 */
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { sensorPin } from "@/utils/sensorPins";

const props = defineProps({ sensorId: { type: String, default: "" } });
const { locale } = useI18n();

const project = computed(() => {
  const p = props.sensorId ? sensorPin(props.sensorId)?.project : null;
  return p?.link && p?.name ? p : null;
});
const mesh = computed(() => {
  const p = props.sensorId ? sensorPin(props.sensorId) : null;
  return p?.kind === "mesh" && p.poweredBy ? p : null;
});
const note = computed(() => {
  const n = project.value?.note;
  if (!n) return "";
  return typeof n === "string" ? n : n[locale.value] || n.en || "";
});
</script>

<style scoped>
/* Stands out from the technical tiles around it (Sergei, 22.12): accent colour, larger text */
.sensor-description {
  margin: calc(var(--gap) * 0.5) 0 0;
  border-radius: 12px;
  border-left: 6px solid var(--color-blue, #0062ff);
  background: color-mix(in srgb, var(--color-blue, #0062ff) 9%, transparent);
  padding: 14px 16px;
  display: grid;
  gap: 6px;
}
.sensor-description__title {
  font-weight: 700;
  font-size: 0.85em;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-blue, #0062ff);
}
.sensor-description__line {
  margin: 0;
  font-size: 1.15em;
  line-height: 1.45;
}
.sensor-description__tm {
  display: block;
  font-size: 0.7em;
  opacity: 0.75;
}
.sensor-description__line a {
  font-weight: 700;
}
</style>

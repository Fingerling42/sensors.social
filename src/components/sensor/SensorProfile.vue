<template>
  <section v-if="state !== 'hidden'" class="sensor-profile" :class="`sensor-profile--${state}`">
    <template v-if="state === 'filled'">
      <div class="sensor-profile__head">
        <span class="sensor-profile__title">{{ $t("sensorpopup.profileTitle") }}</span>
        <span class="sensor-profile__by">{{ $t("sensorpopup.profileByOwner") }}</span>
      </div>
      <div class="sensor-profile__body">
        <div v-if="profile.images.length" class="sensor-profile__photos">
          <button
            v-for="cid in profile.images"
            :key="cid"
            type="button"
            class="sensor-profile__thumb"
            :aria-label="$t('sensorpopup.profilePhotoAlt')"
            @click="open = cid"
          >
            <img :src="imageUrl(cid)" alt="" loading="lazy" />
          </button>
        </div>
        <p
          v-if="profile.description"
          class="sensor-profile__text"
          :class="{ 'sensor-profile__text--open': expanded }"
          @click="expanded = !expanded"
        >
          {{ profile.description }}
        </p>
      </div>
    </template>

    <Teleport to="body">
      <div
        v-if="open"
        class="sensor-profile-lightbox"
        role="dialog"
        :aria-label="$t('sensorpopup.profilePhotoAlt')"
        @click="open = null"
        @keydown.esc="open = null"
      >
        <img :src="imageUrl(open)" :alt="$t('sensorpopup.profilePhotoAlt')" />
      </div>
    </Teleport>
  </section>
</template>

<script setup>
// Sensor social profile: the owner's photos and a few words, set from the sensors.social app
// (CPS node on Robonomics → profile.json → photos pinned by RoSeMAN's Kubo).
// Shown under the chart: a row of photos across the card, the owner's words below.
// No profile or API unreachable: nothing at all (the released app cannot add a profile yet).
import { ref, watch } from "vue";
import { settings } from "@config";

const props = defineProps({ sensorId: { type: String, default: null } });

const api = String(settings?.PROFILE_API || "").replace(/\/*$/, "/");
const state = ref("hidden"); // hidden | filled
const profile = ref({ images: [], description: "" });
const open = ref(null);
const expanded = ref(false);
const imageUrl = (cid) => `${api}v2/profile/image/${encodeURIComponent(cid)}`;

let seq = 0;
watch(
  () => props.sensorId,
  async (id) => {
    const my = ++seq;
    state.value = "hidden";
    expanded.value = false;
    open.value = null;
    if (!id || !settings?.PROFILE_API) return;
    try {
      const res = await fetch(`${api}v2/profile/${encodeURIComponent(id)}`);
      if (!res.ok || my !== seq) return;
      const p = (await res.json())?.result;
      if (my !== seq) return;
      const images = Array.isArray(p?.images) ? p.images.slice(0, 3) : [];
      const description = p?.description || "";
      profile.value = { images, description };
      state.value = images.length || description ? "filled" : "hidden";
    } catch {
      // the map works without profiles
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.sensor-profile {
  margin: calc(var(--gap) * 0.5) 0 var(--gap);
}
.sensor-profile--filled {
  border: 1px solid var(--color-light-gray, #e3e3e3);
  border-radius: 12px;
  padding: 10px 12px;
  display: grid;
  gap: 8px;
}
.sensor-profile__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.sensor-profile__title {
  font-weight: 700;
}
.sensor-profile__by {
  font-size: 0.8em;
  opacity: 0.6;
}
.sensor-profile__body {
  display: grid;
  gap: 10px;
}
.sensor-profile__photos {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  max-width: 480px;
}
.sensor-profile__thumb {
  aspect-ratio: 1;
  padding: 0;
  border: 0;
  border-radius: 10px;
  overflow: hidden;
  cursor: zoom-in;
  background: var(--color-light-gray, #eee);
}
.sensor-profile__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.sensor-profile__text {
  margin: 0;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  cursor: pointer;
}
.sensor-profile__text--open {
  -webkit-line-clamp: unset;
  white-space: pre-line;
}
.sensor-profile-lightbox {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: zoom-out;
}
.sensor-profile-lightbox img {
  max-width: 94vw;
  max-height: 90vh;
  border-radius: 8px;
}
</style>

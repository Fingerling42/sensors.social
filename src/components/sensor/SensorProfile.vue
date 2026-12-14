<template>
  <section v-if="state !== 'hidden'" class="sensor-profile" :class="`sensor-profile--${state}`">
    <template v-if="state === 'filled'">
      <div class="sensor-profile__head">
        <span class="sensor-profile__title">{{ $t("sensorpopup.profileTitle") }}</span>
        <span class="sensor-profile__by">
          {{ $t("sensorpopup.profileByOwner") }} ·
          <button type="button" class="sensor-profile__link" @click="reporting = !reporting">
            {{ $t("sensorpopup.profileReport") }}
          </button>
        </span>
      </div>
      <form
        v-if="reporting && !reported"
        class="sensor-profile__report"
        @submit.prevent="sendReport"
      >
        <b>{{ $t("sensorpopup.profileReportTitle") }}</b>
        <label v-for="r in REPORT_REASONS" :key="r" class="sensor-profile__reason">
          <input v-model="reason" type="radio" name="profile-report-reason" :value="r" required />
          {{ $t(`sensorpopup.reason.${r}`) }}
        </label>
        <textarea
          v-model="details"
          rows="2"
          maxlength="500"
          :placeholder="$t('sensorpopup.profileReportComment')"
        ></textarea>
        <span class="sensor-profile__actions">
          <button type="submit" class="button" :disabled="!reason || sending">
            {{ $t("sensorpopup.profileReportSend") }}
          </button>
          <button type="button" class="sensor-profile__link" @click="reporting = false">
            {{ $t("sensorpopup.profileReportCancel") }}
          </button>
          <router-link class="sensor-profile__link" :to="rulesPath" target="_blank">
            {{ $t("sensorpopup.profileRules") }}
          </router-link>
        </span>
        <p v-if="failed" class="sensor-profile__msg">
          {{ $t("sensorpopup.profileReportFailed") }}
          <a :href="`mailto:${REPORT_EMAIL}`">{{ REPORT_EMAIL }}</a>
        </p>
      </form>
      <p v-if="reported" class="sensor-profile__msg">{{ $t("sensorpopup.profileReportThanks") }}</p>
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

    <div v-else class="sensor-profile__empty">
      <span class="sensor-profile__slot" aria-hidden="true">
        <font-awesome-icon icon="fa-solid fa-camera" />
      </span>
      <span class="sensor-profile__empty-text">
        <b>{{ $t("sensorpopup.profileTitle") }}</b>
        <span>{{ $t("sensorpopup.profileEmpty") }}</span>
        <span>{{ $t("sensorpopup.profileEmptyCta") }}</span>
        <span class="sensor-profile__stores">
          <a :href="GOOGLE_PLAY_URL" target="_blank" rel="noopener">
            <font-awesome-icon icon="fa-brands fa-google-play" aria-hidden="true" />
            {{ $t("app.download") }}
          </a>
          <a :href="TESTFLIGHT_URL" target="_blank" rel="noopener">
            <font-awesome-icon icon="fa-brands fa-apple" aria-hidden="true" />
            {{ $t("app.downloadIos") }}
          </a>
        </span>
      </span>
    </div>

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
// No profile: an invitation to add one in the app, with the store links. API unreachable: nothing at all.
import { computed, ref, watch } from "vue";
import { settings } from "@config";
import { GOOGLE_PLAY_URL, TESTFLIGHT_URL } from "@/config/androidApp";
import { REPORT_EMAIL, REPORT_REASONS } from "@/config/profileReports";
import { useI18n } from "vue-i18n";

const props = defineProps({ sensorId: { type: String, default: null } });

const api = String(settings?.PROFILE_API || "").replace(/\/*$/, "/");
const state = ref("hidden"); // hidden | empty | filled
const profile = ref({ images: [], description: "" });
const open = ref(null);
const expanded = ref(false);
// Report (App Store guideline 1.2 for the app; the same on the map): RoSeMAN stores it and tells
// the moderators. A taken-down profile comes back as hidden: true and is not shown at all.
const reporting = ref(false);
const reported = ref(false);
const failed = ref(false);
const sending = ref(false);
const reason = ref("");
const details = ref("");
const { locale } = useI18n();
const rulesPath = computed(() =>
  locale.value === "ru" ? "/ru/content-rules/" : "/content-rules/"
);

async function sendReport() {
  sending.value = true;
  failed.value = false;
  try {
    const res = await fetch(`${api}v2/profile/${encodeURIComponent(props.sensorId)}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reason: reason.value,
        image: open.value || null,
        details: details.value.trim() || undefined,
      }),
    });
    if (!res.ok) throw new Error(String(res.status));
    reported.value = true;
  } catch {
    failed.value = true;
  } finally {
    sending.value = false;
  }
}
const imageUrl = (cid) => `${api}v2/profile/image/${encodeURIComponent(cid)}`;

let seq = 0;
watch(
  () => props.sensorId,
  async (id) => {
    const my = ++seq;
    state.value = "hidden";
    expanded.value = false;
    open.value = null;
    reporting.value = reported.value = failed.value = false;
    reason.value = details.value = "";
    if (!id || !settings?.PROFILE_API) return;
    try {
      const res = await fetch(`${api}v2/profile/${encodeURIComponent(id)}`);
      if (!res.ok || my !== seq) return;
      const p = (await res.json())?.result;
      if (my !== seq || p?.hidden) return;
      const images = Array.isArray(p?.images) ? p.images.slice(0, 3) : [];
      const description = p?.description || "";
      profile.value = { images, description };
      state.value = images.length || description ? "filled" : "empty";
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
.sensor-profile__link {
  border: 0;
  background: none;
  padding: 0;
  font: inherit;
  color: var(--color-link, #0066cc);
  cursor: pointer;
  text-decoration: underline;
}
.sensor-profile__report {
  display: grid;
  gap: 6px;
  max-width: 480px;
  font-size: 0.9em;
}
.sensor-profile__reason {
  display: flex;
  gap: 8px;
  align-items: center;
}
.sensor-profile__report textarea {
  font: inherit;
  padding: 6px 8px;
}
.sensor-profile__actions {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}
.sensor-profile__msg {
  margin: 0;
  font-size: 0.9em;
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
.sensor-profile__empty {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 8px 12px 8px 8px;
  border: 1px dashed var(--color-gray, #b9b9b9);
  border-radius: 12px;
  color: inherit;
  text-decoration: none;
}
.sensor-profile__slot {
  flex: none;
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-light-gray, #f0f0f0);
  opacity: 0.8;
}
.sensor-profile__empty-text {
  display: grid;
  gap: 1px;
  font-size: 0.85em;
  line-height: 1.35;
}
.sensor-profile__stores {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin-top: 2px;
}
.sensor-profile__stores a {
  color: var(--color-blue, #0066cc);
  font-weight: 600;
  text-decoration: none;
}
.sensor-profile__stores a:hover {
  text-decoration: underline;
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

<template>
  <MetaInfo
    :pageTitle="$t('seo.contentRulesTitle')"
    :pageDescription="$t('seo.contentRulesDescription')"
  />
  <PageTextLayout>
    <div class="pagetext-prose">
      <div class="pagetext-header">
        <div class="pagetext-eyebrow">sensors.social</div>
        <h1 class="pagetext-title">{{ $t("contentrules.title") }}</h1>
        <p class="pagetext-subtitle">{{ $t("contentrules.description") }}</p>
      </div>

      <section class="content-rules__section">
        <h2>{{ $t("contentrules.allowedTitle") }}</h2>
        <ul>
          <li>{{ $t("contentrules.allowed1") }}</li>
          <li>{{ $t("contentrules.allowed2") }}</li>
        </ul>
      </section>

      <section class="content-rules__section">
        <h2>{{ $t("contentrules.forbiddenTitle") }}</h2>
        <ul>
          <li>{{ $t("contentrules.forbidden1") }}</li>
          <li>{{ $t("contentrules.forbidden2") }}</li>
          <li>{{ $t("contentrules.forbidden3") }}</li>
          <li>{{ $t("contentrules.forbidden4") }}</li>
          <li>{{ $t("contentrules.forbidden5") }}</li>
        </ul>
      </section>

      <section class="content-rules__section">
        <h2>{{ $t("contentrules.reportTitle") }}</h2>
        <p>{{ $t("contentrules.report1") }}</p>
        <p>{{ $t("contentrules.report2") }}</p>
        <p>
          {{ $t("contentrules.contact") }}
          <a :href="`mailto:${REPORT_EMAIL}`">{{ REPORT_EMAIL }}</a>
        </p>
      </section>
    </div>
  </PageTextLayout>
</template>

<script setup>
// What may be published in a sensor profile (photos and words from owners, public on the map),
// how to report it and what moderators do. The app links here before an owner publishes.
import MetaInfo from "../components/MetaInfo.vue";
import PageTextLayout from "../components/layouts/PageText.vue";
import { REPORT_EMAIL } from "@/config/profileReports";
</script>

<style scoped>
.content-rules__section:not(:last-of-type) {
  margin-bottom: 2.5rem;
}
</style>

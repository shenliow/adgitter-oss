<!--
  One house ad (lib/ads/houseAds.ts), laid out for the ad strip. Plain app
  markup: no frame, no network. Labelled as advertising like any other ad.
  Colours come from the strip (`--ad-text` / `--ad-muted`, set by AdBanner).
-->
<script lang="ts">
  import { t } from '../lib/i18n/index.svelte';
  import type { HouseAd, HouseAdTab } from '../lib/ads/houseAds';

  let {
    ad,
    onOpenSettings,
  }: {
    ad: HouseAd;
    onOpenSettings?: (tab: HouseAdTab) => void;
  } = $props();

  /** Fills the trial's title; the other messages have no placeholders. */
  const params = $derived({ plan: t('plan.advance'), days: 14 });
</script>

<div class="house" data-ad={ad.id}>
  <div class="copy">
    <p class="title">
      <span class="tag">{t('ad.label')}</span>{t(ad.title, params)}
    </p>
    <p class="body">{t(ad.body, params)}</p>
  </div>
  {#if onOpenSettings}
    <button class="cta" onclick={() => onOpenSettings(ad.tab)}
      >{t(ad.cta)}</button
    >
  {/if}
</div>

<style>
  .house {
    box-sizing: border-box;
    height: 100%;
    /* Clears the strip's "Remove ads" corner. */
    padding: 0 130px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 24px;
    color: var(--ad-text, var(--fg));
  }
  .copy {
    min-width: 0;
    max-width: 460px;
  }
  .copy p {
    margin: 0;
  }
  .title {
    font-size: 14px;
    font-weight: 600;
    line-height: 1.4;
  }
  .tag {
    display: inline-block;
    margin-right: 8px;
    padding: 0 5px;
    border: 1px solid currentColor;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 400;
    line-height: 15px;
    vertical-align: 1px;
    color: var(--ad-muted, var(--fg-soft));
  }
  .body {
    margin-top: 3px;
    font-size: 12px;
    line-height: 1.4;
    color: var(--ad-muted, var(--fg-soft));
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
  }
  .cta {
    flex: 0 0 auto;
    height: 30px;
    padding: 0 14px;
    border: 1px solid currentColor;
    border-radius: 8px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }
  .cta:hover {
    background: var(--row-hover);
  }
</style>

<!--
  Persistent, non-dismissable "operation paused" bar (E2 gesture-ops conflict
  resolution). Shown while a merge/rebase/squash/reword/cherry-pick (or one
  started outside the app) sits paused: names the op/branch/commit, and offers
  Continue — disabled until every conflicted file is staged (the parent derives
  `continueDisabled` from the live RepoStatus) — and Abort, which the parent
  gates behind a ConfirmDialog. Abort is NEVER disabled except while a request
  is in flight, so the user can always get out; a failed continue/abort shows
  its message inline, and a failed abort offers "Force discard paused state".
-->
<script lang="ts">
  import { t } from '../lib/i18n/index.svelte';

  let {
    op,
    branch,
    sha,
    external = false,
    stashed = false,
    continueDisabled = false,
    busy = false,
    error = null,
    canForceDiscard = false,
    onContinue = () => {},
    onAbort = () => {},
    onForceDiscard = () => {},
  }: {
    /** The paused op ("merge" | "rebase" | "squash" | "reword" | "cherry-pick" | ...). */
    op: string;
    /** The branch the op is running on. */
    branch: string;
    /** The commit that was being applied when the conflict hit. */
    sha: string;
    /** Started outside ADGitter (git CLI) or orphaned. */
    external?: boolean;
    /** Uncommitted changes were auto-stashed; restored on continue/abort. */
    stashed?: boolean;
    /** True while the repo status still lists conflicted paths. */
    continueDisabled?: boolean;
    /** A continue/abort IPC call is in flight. */
    busy?: boolean;
    /** Inline message from the last failed continue/abort/discard. */
    error?: string | null;
    /** Offer the last-resort "Force discard paused state" action. */
    canForceDiscard?: boolean;
    onContinue?: () => void;
    onAbort?: () => void;
    onForceDiscard?: () => void;
  } = $props();

  const params = $derived({ op, branch, short: sha.slice(0, 7) });
</script>

<div class="resolve-banner" role="status">
  <div class="row">
    <span class="text">
      {external
        ? t('resolve.bannerExternal', params)
        : t('resolve.banner', params)}
    </span>
    <button
      class="continue"
      disabled={continueDisabled || busy}
      title={continueDisabled
        ? t('resolve.stageAllFirst')
        : t('resolve.continue')}
      onclick={onContinue}
    >
      {busy ? '…' : t('resolve.continue')}
    </button>
    <button class="abort" disabled={busy} onclick={onAbort}>
      {t('resolve.abort')}
    </button>
  </div>
  {#if stashed}
    <div class="note stash">{t('resolve.stashedNote')}</div>
  {/if}
  {#if error}
    <div class="note error" role="alert">{error}</div>
  {/if}
  {#if canForceDiscard}
    <div class="note">
      <button class="discard" disabled={busy} onclick={onForceDiscard}>
        {t('resolve.forceDiscard')}
      </button>
    </div>
  {/if}
</div>

<style>
  .resolve-banner {
    position: absolute;
    top: 48px;
    left: 50%;
    transform: translateX(-50%);
    /* Above the files panel (z-index: 6); the graph's own lock overlay is
     * trapped inside MetroGraph's stacking context so it can't reach here. */
    z-index: 7;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px 14px;
    max-width: calc(100% - 32px);
    font-size: 12px;
    color: var(--fg);
    background: var(--panel-bg);
    border: 1px solid var(--lane-7);
    border-radius: 10px;
    box-shadow: var(--panel-shadow);
  }
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .note {
    font-size: 11px;
    color: var(--fg-soft);
  }
  .note.error {
    color: var(--lane-7);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .discard {
    background: transparent;
    color: var(--fg-soft);
    border: 1px solid var(--lane-7);
    height: 22px;
    font-size: 11px;
  }
  .text {
    color: var(--fg-soft);
  }
  button {
    height: 26px;
    padding: 0 12px;
    border: 0;
    border-radius: 7px;
    font: inherit;
    font-size: 12px;
    cursor: pointer;
    flex: 0 0 auto;
  }
  .continue {
    background: var(--select-ring);
    color: #fff;
  }
  .abort {
    background: var(--lane-7);
    color: #fff;
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }
</style>

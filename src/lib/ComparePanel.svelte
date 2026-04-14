<script>
  export let rows = []
  export let onRemove
  export let onClearAll
</script>

<div class="compare-panel">
  <div class="compare-header">
    <span class="compare-label">Comparing</span>
    {#if rows.length < 2}
      <span class="compare-hint">Select one more row to compare</span>
    {/if}
    {#if rows.length > 1}
      <button class="clear-all-btn" on:click={onClearAll}>Clear all</button>
    {/if}
  </div>
  <div class="compare-cards">
    {#each rows as row}
      <div class="compare-card">
        <div class="card-top">
          <div class="card-name">{row.Name}</div>
          <button class="card-remove" on:click={() => onRemove(row)} title="Remove">×</button>
        </div>
        <div class="card-meta">
          <span>{row.Warband}</span>
          {#if row.Cost}<span class="card-cost">{row.Cost}</span>{/if}
          {#if row.Mechanic}<span class="card-mechanic">{row.Mechanic}</span>{/if}
        </div>
        <p class="card-desc">{row.Description || '—'}</p>
        {#if row['Similar To']}
          <div class="card-similar">
            <strong>Similar to</strong> {row['Similar To']}
          </div>
        {/if}
      </div>
    {/each}
    {#if rows.length === 1}
      <div class="compare-card compare-placeholder">
        <span>Pick a second ability</span>
      </div>
    {/if}
  </div>
</div>

<style>
  .compare-panel {
    flex-shrink: 0;
    border-bottom: 2px solid var(--accent);
    background: var(--detail-bg);
    padding: 0.75rem 1.25rem;
  }

  .compare-header {
    display: flex;
    align-items: baseline;
    gap: 0.75rem;
    margin-bottom: 0.6rem;
  }

  .compare-label {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--accent-hi);
  }

  .compare-hint {
    font-size: 0.82rem;
    color: var(--text-muted);
    font-style: italic;
  }

  .clear-all-btn {
    margin-left: auto;
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-muted);
    font-size: 0.75rem;
    padding: 0.2rem 0.55rem;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
  }

  .clear-all-btn:hover {
    border-color: var(--accent);
    color: var(--text);
  }

  .compare-cards {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }

  .compare-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.75rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .compare-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    border-style: dashed;
    color: var(--text-muted);
    font-style: italic;
    font-size: 0.85rem;
  }

  .card-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .card-name {
    font-weight: 700;
    font-size: 1rem;
    color: var(--text);
    line-height: 1.3;
  }

  .card-remove {
    flex-shrink: 0;
    background: none;
    border: none;
    color: var(--text-muted);
    font-size: 1.1rem;
    line-height: 1;
    cursor: pointer;
    padding: 0;
    transition: color 0.15s;
  }

  .card-remove:hover { color: var(--accent); }

  .card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    font-size: 0.82rem;
    color: var(--text-muted);
    align-items: center;
  }

  .card-cost {
    background: var(--surface-2);
    border-radius: 4px;
    padding: 0.1em 0.4em;
    color: var(--text);
    font-size: 0.72rem;
  }

  .card-mechanic {
    font-style: italic;
    color: var(--accent-hi);
  }

  .card-desc {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.55;
    color: var(--text);
  }

  .card-similar {
    font-size: 0.82rem;
    color: var(--text-muted);
    border-top: 1px solid var(--border);
    padding-top: 0.4rem;
    margin-top: 0.2rem;
  }

  .card-similar strong {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--accent-hi);
    margin-right: 0.3em;
  }
</style>

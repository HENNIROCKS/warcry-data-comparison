<script>
  import { onMount } from 'svelte'

  export let allRows = []
  export let filters = {}
  export let clusterLabel = ''
  export let onReset

  $: grandAlliances = ['', ...unique(allRows, 'Grand Alliance')]
  $: warbands = ['', ...unique(
    filters['Grand Alliance']
      ? allRows.filter(r => r['Grand Alliance'] === filters['Grand Alliance'])
      : allRows,
    'Warband'
  )]
  $: types = unique(allRows, 'Type')
  $: mechanics = ['', ...unique(allRows, 'Mechanic').filter(m => m && m !== 'no effect')]

  const COSTS = ['[Double]', '[Triple]', '[Quad]']

  function unique(rows, key) {
    return [...new Set(rows.map(r => r[key]).filter(Boolean))].sort()
  }

  function toggleType(type) {
    const sel = new Set(filters.types || [])
    sel.has(type) ? sel.delete(type) : sel.add(type)
    filters = { ...filters, types: [...sel] }
  }

  function toggleCost(cost) {
    const sel = new Set(filters.costs || [])
    sel.has(cost) ? sel.delete(cost) : sel.add(cost)
    filters = { ...filters, costs: [...sel] }
  }

  $: activeFilterCount = [
    filters.search,
    filters['Grand Alliance'],
    filters.Warband,
    filters.Mechanic,
    filters.hasSimilar || undefined,
    filters.gapsOnly || undefined,
    filters.similarCluster || undefined,
    ...((filters.costs || []).length ? [true] : []),
    ...((filters.types || []).length ? [true] : []),
  ].filter(Boolean).length

  $: hasFilters = activeFilterCount > 0

  // "How to use" open on first visit
  let helpOpen = false
  let helpMounted = false

  onMount(() => {
    helpOpen = !localStorage.getItem('warcry-help-seen')
    helpMounted = true
  })

  $: if (helpMounted && !helpOpen) {
    localStorage.setItem('warcry-help-seen', '1')
  }
</script>

<aside class="filter-bar">
  <details class="help" bind:open={helpOpen}>
    <summary>How to use</summary>
    <div class="help-body">
      <p><strong>≈</strong> on a row means similar abilities in other warbands are documented. Expand the row to see them, or click <em>Show all similar</em> to filter to that cluster.</p>
      <p><strong>?</strong> means this entry shares mechanic and cost with others but has no documented similarities yet — a potential duplicate to investigate.</p>
      <p>Use <strong>⊕</strong> to pin up to two rows for side-by-side description comparison.</p>
    </div>
  </details>

  <button class="reset-btn" on:click={onReset} disabled={!hasFilters}>
    Reset filters
    {#if activeFilterCount > 0}<span class="filter-badge">{activeFilterCount}</span>{/if}
  </button>

  <div class="filter-group">
    <label class="filter-label">Search</label>
    <input
      class="text-input"
      type="search"
      placeholder="Name or description…"
      value={filters.search || ''}
      on:input={e => filters = { ...filters, search: e.target.value }}
    />
  </div>

  <div class="filter-group">
    <label class="filter-label">Grand Alliance</label>
    <select
      value={filters['Grand Alliance'] || ''}
      on:change={e => filters = { ...filters, 'Grand Alliance': e.target.value, Warband: '' }}
    >
      {#each grandAlliances as ga}
        <option value={ga}>{ga || 'All'}</option>
      {/each}
    </select>
  </div>

  <div class="filter-group">
    <label class="filter-label">Warband</label>
    <select
      value={filters.Warband || ''}
      on:change={e => filters = { ...filters, Warband: e.target.value }}
    >
      {#each warbands as wb}
        <option value={wb}>{wb || 'All'}</option>
      {/each}
    </select>
  </div>

  <div class="filter-group">
    <label class="filter-label">Mechanic</label>
    <select
      value={filters.Mechanic || ''}
      on:change={e => filters = { ...filters, Mechanic: e.target.value }}
    >
      {#each mechanics as m}
        <option value={m}>{m || 'All'}</option>
      {/each}
    </select>
  </div>

  <div class="filter-group">
    <label class="filter-label">Duplicates</label>
    <div class="check-list">
      <label class="check-item" class:checked={filters.hasSimilar} title="Show only entries that have documented similar abilities in other warbands">
        <input
          type="checkbox"
          checked={filters.hasSimilar || false}
          on:change={() => filters = { ...filters, hasSimilar: !filters.hasSimilar, gapsOnly: false }}
        />
        <span>≈ Has similar</span>
      </label>
      <label class="check-item" class:checked={filters.gapsOnly} title="Show entries that share mechanic and cost with others but have no documented similarities yet — potential undocumented duplicates">
        <input
          type="checkbox"
          checked={filters.gapsOnly || false}
          on:change={() => filters = { ...filters, gapsOnly: !filters.gapsOnly, hasSimilar: false }}
        />
        <span>? Gaps only</span>
      </label>
    </div>
  </div>

  <div class="filter-group">
    <label class="filter-label">Cost</label>
    <div class="check-list">
      {#each COSTS as cost}
        <label class="check-item" class:checked={(filters.costs || []).includes(cost)}>
          <input
            type="checkbox"
            checked={(filters.costs || []).includes(cost)}
            on:change={() => toggleCost(cost)}
          />
          <span>{cost}</span>
        </label>
      {/each}
    </div>
  </div>

  <div class="filter-group">
    <label class="filter-label">Type</label>
    <div class="check-list">
      {#each types as type}
        <label class="check-item" class:checked={(filters.types || []).includes(type)}>
          <input
            type="checkbox"
            checked={(filters.types || []).includes(type)}
            on:change={() => toggleType(type)}
          />
          <span>{type}</span>
        </label>
      {/each}
    </div>
  </div>

  {#if filters.similarCluster}
    <div class="filter-group">
      <label class="filter-label">Showing cluster</label>
      <button class="cluster-btn" on:click={() => filters = {}}>
        {clusterLabel} <span class="dismiss">×</span>
      </button>
    </div>
  {/if}

</aside>

<style>
  .filter-bar {
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
    padding: 1.5rem;
    background: var(--surface);
    border-right: 1px solid var(--border);
    min-width: 240px;
    width: 240px;
    overflow-y: auto;
  }

  .filter-label {
    display: block;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 0.6rem;
  }

  .text-input,
  select {
    width: 100%;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--border);
    border-radius: 6px;
    background: var(--bg);
    color: var(--text);
    font-size: 0.875rem;
  }

  .text-input:focus,
  select:focus {
    outline: 2px solid var(--accent);
    outline-offset: -1px;
  }

  .check-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .check-item {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.1rem 0;
    color: var(--text-muted);
    font-size: 0.875rem;
    cursor: pointer;
    transition: color 0.15s;
    user-select: none;
  }

  .check-item:hover {
    color: var(--text);
  }

  .check-item.checked {
    color: var(--text);
  }

  .check-item input[type="checkbox"] {
    accent-color: var(--accent);
    width: 14px;
    height: 14px;
    margin: 0;
    cursor: pointer;
    flex-shrink: 0;
  }

  .cluster-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 0.4rem 0.6rem;
    background: var(--bg);
    border: 1px solid var(--accent);
    border-radius: 6px;
    color: var(--accent-hi);
    font-size: 0.875rem;
    cursor: pointer;
    gap: 0.5rem;
    transition: background 0.15s;
  }

  .cluster-btn:hover {
    background: var(--surface-2);
  }

  .dismiss {
    font-size: 1rem;
    line-height: 1;
    opacity: 0.8;
  }

  .help {
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 0 0.6rem;
  }

  .help summary {
    padding: 0.45rem 0;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
    cursor: pointer;
    user-select: none;
    list-style: none;
  }

  .help summary::before {
    content: '▸ ';
    font-size: 0.65rem;
  }

  .help[open] summary::before {
    content: '▾ ';
  }

  .help-body {
    padding: 0 0 0.6rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .help-body p {
    margin: 0;
    font-size: 0.82rem;
    line-height: 1.5;
    color: var(--text-muted);
  }

  .help-body strong {
    color: var(--accent-hi);
  }

  .reset-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.5rem 0.6rem;
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-muted);
    font-size: 0.875rem;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
  }

  .reset-btn:not(:disabled):hover {
    border-color: var(--accent);
    color: var(--text);
  }

  .reset-btn:disabled {
    opacity: 0.35;
    cursor: default;
  }

  .filter-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--accent);
    color: #fff;
    font-size: 0.7rem;
    font-weight: 700;
    min-width: 1.25em;
    height: 1.25em;
    border-radius: 99px;
    padding: 0 0.3em;
    line-height: 1;
  }
</style>

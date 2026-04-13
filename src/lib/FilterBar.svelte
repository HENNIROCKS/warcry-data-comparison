<script>
  export let allRows = []
  export let filters = {}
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

  function unique(rows, key) {
    return [...new Set(rows.map(r => r[key]).filter(Boolean))].sort()
  }

  function toggle(type) {
    const sel = new Set(filters.types || [])
    sel.has(type) ? sel.delete(type) : sel.add(type)
    filters = { ...filters, types: [...sel] }
  }

  function allSelected() {
    return !filters.types || filters.types.length === 0 || filters.types.length === types.length
  }

  function toggleAll() {
    filters = { ...filters, types: [] }
  }
</script>

<aside class="filter-bar">
  <div class="filter-group">
    <label class="filter-label">Search</label>
    <input
      class="search-input"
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
    <label class="filter-label">Type</label>
    <div class="type-chips">
      <button
        class="chip {allSelected() ? 'active' : ''}"
        on:click={toggleAll}
      >All</button>
      {#each types as type}
        <button
          class="chip {(filters.types || []).includes(type) ? 'active' : ''}"
          on:click={() => toggle(type)}
        >{type}</button>
      {/each}
    </div>
  </div>

  {#if filters.similarCluster}
    <div class="filter-group">
      <label class="filter-label">Showing cluster</label>
      <button class="cluster-tag" on:click={() => filters = {}}>
        {filters._clusterLabel} <span class="dismiss">×</span>
      </button>
    </div>
  {/if}

  <button class="reset-btn" on:click={onReset}>Reset filters</button>
</aside>

<style>
  .filter-bar {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    padding: 1.25rem;
    background: var(--surface);
    border-right: 1px solid var(--border);
    min-width: 220px;
    width: 220px;
    overflow-y: auto;
  }

  .filter-label {
    display: block;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 0.4rem;
  }

  .search-input,
  select {
    width: 100%;
    padding: 0.45rem 0.6rem;
    border: 1px solid var(--border);
    border-radius: 6px;
    background: var(--bg);
    color: var(--text);
    font-size: 0.875rem;
    box-sizing: border-box;
  }

  .search-input:focus,
  select:focus {
    outline: 2px solid var(--accent);
    outline-offset: -1px;
  }

  .type-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .chip {
    padding: 0.25rem 0.6rem;
    border-radius: 99px;
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--text-muted);
    font-size: 0.75rem;
    cursor: pointer;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
    white-space: nowrap;
  }

  .chip.active {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff;
  }

  .chip:hover:not(.active) {
    border-color: var(--accent);
    color: var(--accent);
  }

  .reset-btn {
    margin-top: auto;
    padding: 0.5rem;
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-muted);
    font-size: 0.8rem;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
  }

  .reset-btn:hover {
    border-color: var(--accent);
    color: var(--accent);
  }

  .cluster-tag {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 0.4rem 0.6rem;
    background: var(--accent);
    border: none;
    border-radius: 6px;
    color: #fff;
    font-size: 0.8rem;
    cursor: pointer;
    text-align: left;
    gap: 0.5rem;
  }

  .cluster-tag:hover {
    opacity: 0.85;
  }

  .dismiss {
    font-size: 1rem;
    line-height: 1;
    opacity: 0.8;
  }
</style>

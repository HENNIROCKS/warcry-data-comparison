<script>
  import { onMount, onDestroy } from 'svelte'
  import FilterBar from './lib/FilterBar.svelte'
  import DataTable from './lib/DataTable.svelte'
  import ComparePanel from './lib/ComparePanel.svelte'

  let allRows = []
  let filters = {}
  let loading = true
  let error = null
  let dark = true
  let pinnedRows = []
  let clusterLabel = ''

  function rowKey(row) {
    return row['Grand Alliance'] + '|' + row['Warband'] + '|' + row['Type'] + '|' + row['Name']
  }

  function togglePin(row) {
    const key = rowKey(row)
    const idx = pinnedRows.findIndex(r => rowKey(r) === key)
    if (idx >= 0) {
      pinnedRows = pinnedRows.filter((_, i) => i !== idx)
    } else if (pinnedRows.length < 2) {
      pinnedRows = [...pinnedRows, row]
    }
  }

  $: pinnedKeys = new Set(pinnedRows.map(rowKey))

  $: gapKeys = computeGaps(allRows)

  function computeGaps(rows) {
    const comboCounts = {}
    for (const r of rows) {
      if (!r.Mechanic || !r.Cost) continue
      const k = r.Mechanic + '|' + r.Cost
      comboCounts[k] = (comboCounts[k] || 0) + 1
    }
    const gaps = new Set()
    for (const r of rows) {
      if (r['Similar To']) continue
      if (!r.Mechanic || !r.Cost) continue
      if (comboCounts[r.Mechanic + '|' + r.Cost] > 1) gaps.add(rowKey(r))
    }
    return gaps
  }

  function handleKey(e) {
    if (e.key === 'Escape' && filters.similarCluster) resetFilters()
  }

  onMount(async () => {
    // Sync theme state from what the inline script already set
    dark = document.documentElement.getAttribute('data-theme') !== 'light'
    window.addEventListener('keydown', handleKey)

    try {
      const res = await fetch(import.meta.env.BASE_URL + 'abilities_reactions.json')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      allRows = await res.json()
    } catch (e) {
      error = e.message
    } finally {
      loading = false
    }
  })

  onDestroy(() => window.removeEventListener('keydown', handleKey))

  function toggleTheme() {
    dark = !dark
    const val = dark ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', val)
    localStorage.setItem('theme', val)
  }

  $: filteredRows = applyFilters(allRows, filters, gapKeys)

  function applyFilters(rows, f, gaps) {
    return rows.filter(r => {
      if (f.similarCluster) {
        return f.similarCluster.includes(r.Name)
      }
      if (f.search) {
        const q = f.search.toLowerCase()
        if (
          !r.Name?.toLowerCase().includes(q) &&
          !r.Description?.toLowerCase().includes(q) &&
          !r.FlavorText?.toLowerCase().includes(q) &&
          !r.Mechanic?.toLowerCase().includes(q) &&
          !r['Similar To']?.toLowerCase().includes(q)
        ) return false
      }
      if (f['Grand Alliance'] && r['Grand Alliance'] !== f['Grand Alliance']) return false
      if (f.Warband && r.Warband !== f.Warband) return false
      if (f.Mechanic && r.Mechanic !== f.Mechanic) return false
      if (f.costs?.length > 0 && !f.costs.includes(r.Cost)) return false
      if (f.hasSimilar && !r['Similar To']) return false
      if (f.gapsOnly && !gaps.has(rowKey(r))) return false
      if (f.types && f.types.length > 0 && !f.types.includes(r.Type)) return false
      return true
    })
  }

  function showSimilar(row) {
    const names = [row.Name]
    if (row['Similar To']) {
      row['Similar To'].split(';').forEach(s => {
        const name = s.trim().replace(/\s*\[.*?\]$/, '').trim()
        if (name) names.push(name)
      })
    }
    clusterLabel = row.Name
    filters = { similarCluster: names }
  }

  function resetFilters() {
    clusterLabel = ''
    filters = {}
  }
</script>

<div class="app-shell">
  <header class="app-header">
    <span class="app-title">Warcry Abilities &amp; Traits Reference</span>
    <span class="subtitle">Compare abilities across warbands</span>
    <button class="theme-toggle" on:click={toggleTheme} title="Toggle theme">
      {dark ? '☀' : '☾'}
    </button>
  </header>

  <div class="app-body">
    {#if loading}
      <div class="state-msg">Loading data…</div>
    {:else if error}
      <div class="state-msg error">Failed to load: {error}</div>
    {:else}
      <FilterBar {allRows} bind:filters {clusterLabel} onReset={resetFilters} />
      <main class="main-content">
        {#if pinnedRows.length > 0}
          <ComparePanel rows={pinnedRows} onRemove={togglePin} onClearAll={() => pinnedRows = []} />
        {/if}
        <DataTable rows={filteredRows} onShowSimilar={showSimilar} {pinnedKeys} onTogglePin={togglePin} {gapKeys} />
      </main>
    {/if}
  </div>
</div>

<style>
  .app-shell {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
  }

  .app-header {
    display: flex;
    align-items: baseline;
    gap: 0.75rem;
    padding: 0.6rem 1.25rem;
    background: var(--bg);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .app-title {
    font-family: 'Germania One', serif;
    font-size: 1.15rem;
    letter-spacing: 0.02em;
    color: var(--text);
  }

  .subtitle {
    font-size: 0.82rem;
    color: var(--text-muted);
    font-style: italic;
    flex: 1;
  }

  .theme-toggle {
    margin-left: auto;
    background: none;
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-muted);
    padding: 0.2rem 0.5rem;
    cursor: pointer;
    font-size: 0.9rem;
    line-height: 1;
    transition: border-color 0.15s, color 0.15s;
  }

  .theme-toggle:hover {
    border-color: var(--accent);
    color: var(--accent);
  }

  .app-body {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  .main-content {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .state-msg {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-muted);
    font-size: 0.9rem;
    font-style: italic;
  }

  .state-msg.error { color: #c0392b; }
</style>

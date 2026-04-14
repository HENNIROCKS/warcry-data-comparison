<script>
  import { onMount, onDestroy } from 'svelte'

  export let rows = []
  export let onShowSimilar = null
  export let pinnedKeys = new Set()
  export let onTogglePin = null
  export let gapKeys = new Set()

  let expandedKey = null
  let sortKey = 'Name'
  let sortDir = 1   // 1 = asc, -1 = desc

  function handleKey(e) {
    if (e.key === 'Escape' && expandedKey) expandedKey = null
  }

  onMount(() => window.addEventListener('keydown', handleKey))
  onDestroy(() => window.removeEventListener('keydown', handleKey))

  const COLS = [
    { key: 'Type',            label: 'Type',      width: '110px' },
    { key: 'Grand Alliance',  label: 'Alliance',  width: '80px'  },
    { key: 'Warband',         label: 'Warband',   width: '160px' },
    { key: 'Name',            label: 'Name',      width: 'auto'  },
    { key: 'Cost',            label: 'Cost',      width: '90px'  },
    { key: 'Mechanic',        label: 'Mechanic',  width: '180px' },
  ]

  const TYPE_COLORS = {
    'Ability':         '#b04a2e',
    'Reaction':        '#7a3b7a',
    'Battle Trait':    '#2e6eb0',
    'Heroic Trait':    '#2e8c5a',
    'Divine Blessing': '#b08a2e',
    'Greater Artefact':'#6b3e26',
    'Lesser Artefact': '#4a6b3e',
  }

  function color(type) {
    return TYPE_COLORS[type] || '#555'
  }

  function rowKey(row) {
    return row['Grand Alliance'] + '|' + row['Warband'] + '|' + row['Type'] + '|' + row['Name']
  }

  function sort(key) {
    if (sortKey === key) sortDir = -sortDir
    else { sortKey = key; sortDir = 1 }
    expandedKey = null
  }

  $: sorted = [...rows].sort((a, b) => {
    const av = a[sortKey] || '', bv = b[sortKey] || ''
    return av < bv ? -sortDir : av > bv ? sortDir : 0
  })

  $: displayItems = buildDisplay(sorted, sortKey)

  function buildDisplay(rows, key) {
    if (key !== 'Mechanic') {
      return rows.map(r => ({ kind: 'row', row: r, groupIndex: 0 }))
    }
    const items = []
    let lastMechanic = null
    let groupIndex = 0
    // Two-pass: first count per mechanic, then build items
    const counts = {}
    for (const r of rows) {
      const m = r.Mechanic || '—'
      counts[m] = (counts[m] || 0) + 1
    }
    for (const r of rows) {
      const m = r.Mechanic || '—'
      if (m !== lastMechanic) {
        if (lastMechanic !== null) groupIndex++
        items.push({ kind: 'header', mechanic: m, count: counts[m], groupIndex })
        lastMechanic = m
      }
      items.push({ kind: 'row', row: r, groupIndex })
    }
    return items
  }

  function toggle(key) {
    expandedKey = expandedKey === key ? null : key
  }

  // --- Card JSON export ---

  const CARD_LABEL_MAP = {
    'Ability':          'ability',
    'Reaction':         'reaction',
    'Battle Trait':     'battle-trait',
    'Heroic Trait':     'heroic-trait',
    'Divine Blessing':  'divine-blessing',
    'Lesser Artefact':  'lesser-artefact',
    'Greater Artefact': 'greater-artefact',
  }

  const ACTIVATION_MAP = {
    '[Double]': 'double',
    '[Triple]': 'triple',
    '[Quad]':   'quad',
  }

  // Only these IDs are valid fighter runemark keys in Warcry Card Creator
  const VALID_FIGHTER_RUNEMARKS = new Set([
    'Agile', 'Ally', 'Beast', 'Berserker', 'Bladeborn', 'Brute', 'Bulwark',
    'Champion', 'Destroyer', 'Elite', 'Ferocious', 'Fly', 'Frenzied', 'Hero',
    'Icon Bearer', 'Minion', 'Monster', 'Mount', 'Mystic', 'Priest', 'Scout',
    'Sentience', 'Terrifying', 'Thrall', 'Trapper', 'Warrior',
  ])

  const GRAND_ALLIANCE_MAP = {
    'Order':       'sentinels-of-order',
    'Chaos':       'agents-of-chaos',
    'Death':       'bringers-of-death',
    'Destruction': 'harbingers-of-destruction',
  }

  function slugify(str) {
    return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }

  function rowToCard(row) {
    const runemarks = row.Runemarks
      ? row.Runemarks.split(',').map(r => r.trim()).filter(r => VALID_FIGHTER_RUNEMARKS.has(r)).slice(0, 2)
          .map(r => ({ id: r, label: r }))
      : []
    const activationType = ACTIVATION_MAP[row.Cost] || null
    return {
      name:              row.Name || '',
      cardLabel:         CARD_LABEL_MAP[row.Type] || slugify(row.Type || ''),
      activationType,
      grandAlliance:     GRAND_ALLIANCE_MAP[row['Grand Alliance']] || '',
      faction:           row.Warband && row.Warband !== 'Universal' ? slugify(row.Warband) : '',
      bladeborn:         '',
      fighterRunemarks:  runemarks,
      showRunemarks:     true,
      freeHierarchy:     false,
      showActivation:    activationType !== null,
      showFlavorText:    !!row.FlavorText,
      showPrerequisite:  false,
      showPointsTable:   false,
      flavorText:        row.FlavorText || '',
      prerequisiteText:  '',
      bodyText:          row.Description || '',
      showCaption:       false,
      imageCaption:      '',
      smallBodyText:     false,
      layoutVariant:     'standard',
      regularPointsValue: '',
      elitePointsValue:  '',
    }
  }

  function downloadJson(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  function exportRow(row) {
    const filename = slugify(row.Name || 'card') + '.json'
    downloadJson(rowToCard(row), filename)
  }

  function exportAll() {
    downloadJson(rows.map(rowToCard), 'warcry-cards.json')
  }
</script>

<div class="table-wrap">
  <div class="result-count">
    <span>{rows.length} result{rows.length !== 1 ? 's' : ''}</span>
    {#if rows.length > 0}
      <button class="export-all-btn" on:click={exportAll} title="Export all filtered rows as card creator JSON">
        Export {rows.length} as card JSON
      </button>
    {/if}
  </div>

  <div class="table-scroll">
    <table>
      <thead>
        <tr>
          {#if onTogglePin}<th class="pin-col"></th>{/if}
          {#each COLS as col}
            <th
              style="width:{col.width}"
              class:sorted={sortKey === col.key}
              on:click={() => sort(col.key)}
            >
              {col.label}
              <span class="sort-icon">{sortKey === col.key ? (sortDir === 1 ? '↑' : '↓') : '↕'}</span>
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each displayItems as item (item.kind === 'header' ? 'h:' + item.mechanic : rowKey(item.row))}
          {#if item.kind === 'header'}
            <tr class="mechanic-group-header">
              <td colspan={COLS.length + (onTogglePin ? 1 : 0)}>
                <span class="group-mechanic">{item.mechanic}</span>
                <span class="group-count">{item.count}</span>
              </td>
            </tr>
          {:else}
            {@const rk = rowKey(item.row)}
            {@const row = item.row}
            <tr
              class="data-row {expandedKey === rk ? 'expanded' : ''} {item.groupIndex % 2 === 1 ? 'band' : ''}"
              on:click={() => toggle(rk)}
            >
              {#if onTogglePin}
                <td class="pin-col" on:click|stopPropagation={() => onTogglePin(row)}>
                  <button
                    class="pin-btn {pinnedKeys.has(rk) ? 'pinned' : ''}"
                    title={pinnedKeys.has(rk) ? 'Remove from comparison' : 'Add to comparison'}
                  >{pinnedKeys.has(rk) ? '⊗' : '⊕'}</button>
                </td>
              {/if}
              {#each COLS as col}
                <td data-label={col.label}>
                  {#if col.key === 'Type'}
                    <span class="type-badge" style="background:{color(row.Type)}">{row.Type}</span>
                  {:else if col.key === 'Mechanic'}
                    <span class="mechanic-tag">{row.Mechanic || '—'}</span>
                  {:else if col.key === 'Name'}
                    <span class="name-cell">
                      <span class="name-text">
                      {row.Name || '—'}{#if row['Similar To']}<span class="similar-mark" title="Has similar abilities">≈</span>{:else if gapKeys.has(rk)}<span class="gap-mark" title="Possibly undocumented duplicate (same mechanic + cost exists elsewhere)">?</span>{/if}
                    </span>
                      {#if row.Description}
                        <span class="desc-preview">{row.Description}</span>
                      {/if}
                    </span>
                  {:else}
                    {row[col.key] || '—'}
                  {/if}
                </td>
              {/each}
            </tr>
            {#if expandedKey === rk}
              <tr class="detail-row">
                <td colspan={COLS.length + (onTogglePin ? 1 : 0)}>
                  <div class="detail-content">
                    {#if row.FlavorText}
                      <div class="detail-flavor">
                        <strong>Flavor text</strong>
                        <p>{row.FlavorText}</p>
                      </div>
                    {/if}
                    <div class="detail-desc" class:full-width={!row['Similar To']}>
                      <strong>Description</strong>
                      <p>{row.Description}</p>
                    </div>
                    {#if row['Similar To']}
                      <div class="detail-similar">
                        <strong>Similar to</strong>
                        <ul>
                          {#each row['Similar To'].split('; ') as s}
                            <li>{s}</li>
                          {/each}
                        </ul>
                        {#if onShowSimilar}
                          <button
                            class="show-similar-btn"
                            on:click|stopPropagation={() => onShowSimilar(row)}
                          >Show all similar →</button>
                        {/if}
                      </div>
                    {/if}
                    {#if row.Runemarks}
                      <div class="detail-runes">
                        <strong>Runemarks</strong> {row.Runemarks}
                      </div>
                    {/if}
                    <div class="detail-export">
                      <button
                        class="export-card-btn"
                        on:click|stopPropagation={() => exportRow(row)}
                        title="Download as card creator JSON"
                      >Export card JSON ↓</button>
                    </div>
                  </div>
                </td>
              </tr>
            {/if}
          {/if}
        {/each}

        {#if sorted.length === 0}
          <tr><td colspan={COLS.length + (onTogglePin ? 1 : 0)} class="empty">No results match your filters.</td></tr>
        {/if}
      </tbody>
    </table>
  </div>
</div>

<style>
  .table-wrap {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .result-count {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    color: var(--text-muted);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .export-all-btn {
    margin-left: auto;
    padding: 0.2rem 0.6rem;
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-muted);
    font-size: 0.8rem;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
  }

  .export-all-btn:hover {
    border-color: var(--accent);
    color: var(--text);
  }

  .table-scroll {
    overflow: auto;
    flex: 1;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
  }

  thead {
    position: sticky;
    top: 0;
    z-index: 2;
    background: var(--surface);
  }

  th {
    padding: 0.6rem 0.75rem;
    text-align: left;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
    border-bottom: 2px solid var(--border);
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
  }

  th:hover, th.sorted { color: var(--accent); }

  .sort-icon {
    margin-left: 0.3em;
    opacity: 0.6;
    font-size: 0.65rem;
  }

  td {
    padding: 0.6rem 0.75rem;
    border-bottom: 1px solid var(--border);
    vertical-align: middle;
    color: var(--text);
  }

  .data-row {
    cursor: pointer;
    transition: background 0.1s;
  }

  .data-row:hover { background: var(--hover); }
  .data-row.expanded { background: var(--hover); }
  .data-row.band { background: var(--surface); }
  .data-row.band:hover,
  .data-row.band.expanded { background: var(--hover); }

  /* Mechanic group headers */
  .mechanic-group-header td {
    padding: 0.3rem 0.75rem;
    background: var(--surface-2);
    border-bottom: 1px solid var(--border);
    border-top: 2px solid var(--border);
  }

  .group-mechanic {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--accent-hi);
  }

  .group-count {
    margin-left: 0.6em;
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .pin-col {
    width: 28px;
    min-width: 28px;
    padding: 0 0 0 0.5rem;
    text-align: center;
  }

  .pin-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1rem;
    line-height: 1;
    color: var(--border);
    padding: 0;
    transition: color 0.15s;
  }

  .data-row:hover .pin-btn { color: var(--text-muted); }
  .pin-btn.pinned { color: var(--accent-hi); }
  .pin-btn.pinned:hover { color: var(--accent); }

  .type-badge {
    display: inline-block;
    padding: 0.15rem 0.55rem;
    border-radius: 99px;
    font-size: 0.75rem;
    font-weight: 600;
    color: #fff;
    white-space: nowrap;
  }

  .mechanic-tag {
    font-size: 0.875rem;
    color: var(--text-muted);
  }

  /* Detail row */
  .detail-row td {
    padding: 0;
    border-bottom: 2px solid var(--accent);
  }

  .detail-content {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    padding: 1rem 1.25rem;
    background: var(--detail-bg);
    font-size: 0.9rem;
  }

  .detail-desc.full-width {
    grid-column: 1 / -1;
  }

  .detail-desc p {
    margin: 0.4rem 0 0;
    line-height: 1.5;
    color: var(--text);
  }

  .detail-similar ul {
    margin: 0.4rem 0 0;
    padding-left: 1.2em;
  }

  .detail-similar li {
    margin: 0.2rem 0;
    color: var(--text);
  }

  .show-similar-btn {
    margin-top: 0.6rem;
    padding: 0.3rem 0.65rem;
    background: transparent;
    border: 1px solid var(--accent);
    border-radius: 6px;
    color: var(--accent-hi);
    font-size: 0.82rem;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }

  .show-similar-btn:hover {
    background: var(--accent);
    color: #fff;
  }

  .name-cell {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .name-text {
    white-space: nowrap;
  }

  .desc-preview {
    font-size: 0.82rem;
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 36ch;
    font-style: italic;
    line-height: 1.3;
  }

  .similar-mark {
    margin-left: 0.35em;
    color: var(--accent-hi);
    font-size: 0.85rem;
    font-style: normal;
    vertical-align: middle;
    cursor: default;
  }

  .gap-mark {
    margin-left: 0.35em;
    color: var(--text-muted);
    font-size: 0.85rem;
    font-style: normal;
    font-weight: 700;
    vertical-align: middle;
    cursor: default;
  }

  .detail-flavor {
    grid-column: 1 / -1;
  }

  .detail-flavor p {
    margin: 0.4rem 0 0;
    font-size: 0.9rem;
    line-height: 1.5;
    color: var(--text-muted);
    font-style: italic;
  }

  .detail-runes {
    grid-column: 1 / -1;
    color: var(--text-muted);
    font-size: 0.875rem;
  }

  .detail-export {
    grid-column: 1 / -1;
    display: flex;
    justify-content: flex-end;
  }

  .export-card-btn {
    padding: 0.3rem 0.65rem;
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-muted);
    font-size: 0.82rem;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
  }

  .export-card-btn:hover {
    border-color: var(--accent);
    color: var(--text);
  }

  .detail-content strong {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--accent-hi);
  }

  .empty {
    text-align: center;
    color: var(--text-muted);
    padding: 3rem;
  }
</style>

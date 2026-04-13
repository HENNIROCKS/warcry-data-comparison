<script>
  export let rows = []
  export let onShowSimilar = null

  let expandedIndex = null
  let sortKey = 'Name'
  let sortDir = 1   // 1 = asc, -1 = desc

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

  function sort(key) {
    if (sortKey === key) sortDir = -sortDir
    else { sortKey = key; sortDir = 1 }
  }

  $: sorted = [...rows].sort((a, b) => {
    const av = a[sortKey] || '', bv = b[sortKey] || ''
    return av < bv ? -sortDir : av > bv ? sortDir : 0
  })

  function toggle(i) {
    expandedIndex = expandedIndex === i ? null : i
  }
</script>

<div class="table-wrap">
  <div class="result-count">{rows.length} result{rows.length !== 1 ? 's' : ''}</div>

  <div class="table-scroll">
    <table>
      <thead>
        <tr>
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
        {#each sorted as row, i (row['Grand Alliance'] + row['Warband'] + row['Type'] + row['Name'])}
          <tr
            class="data-row {expandedIndex === i ? 'expanded' : ''}"
            on:click={() => toggle(i)}
          >
            {#each COLS as col}
              <td data-label={col.label}>
                {#if col.key === 'Type'}
                  <span class="type-badge" style="background:{color(row.Type)}">{row.Type}</span>
                {:else if col.key === 'Mechanic'}
                  <span class="mechanic-tag">{row.Mechanic || '—'}</span>
                {:else if col.key === 'Name'}
                  {row.Name || '—'}{#if row['Similar To']}<span class="similar-mark" title="Has similar abilities">≈</span>{/if}
                {:else}
                  {row[col.key] || '—'}
                {/if}
              </td>
            {/each}
          </tr>
          {#if expandedIndex === i}
            <tr class="detail-row">
              <td colspan={COLS.length}>
                <div class="detail-content">
                  <div class="detail-desc">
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
                </div>
              </td>
            </tr>
          {/if}
        {/each}

        {#if sorted.length === 0}
          <tr><td colspan={COLS.length} class="empty">No results match your filters.</td></tr>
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
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
    color: var(--text-muted);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .table-scroll {
    overflow: auto;
    flex: 1;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.875rem;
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
    font-size: 0.72rem;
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
    padding: 0.55rem 0.75rem;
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

  .type-badge {
    display: inline-block;
    padding: 0.15rem 0.55rem;
    border-radius: 99px;
    font-size: 0.72rem;
    font-weight: 600;
    color: #fff;
    white-space: nowrap;
  }

  .mechanic-tag {
    font-size: 0.78rem;
    color: var(--text-muted);
    font-style: italic;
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
    font-size: 0.85rem;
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
    color: var(--accent);
    font-size: 0.78rem;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }

  .show-similar-btn:hover {
    background: var(--accent);
    color: #fff;
  }

  .similar-mark {
    margin-left: 0.35em;
    color: var(--accent-hi);
    font-size: 0.85rem;
    font-style: normal;
    vertical-align: middle;
    cursor: default;
  }

  .detail-runes {
    grid-column: 1 / -1;
    color: var(--text-muted);
    font-size: 0.8rem;
  }

  .detail-content strong {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--accent);
  }

  .empty {
    text-align: center;
    color: var(--text-muted);
    padding: 3rem;
  }
</style>

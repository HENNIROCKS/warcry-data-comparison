/**
 * Minimal RFC-4180-compatible CSV parser.
 * Returns an array of objects keyed by the header row.
 */
export function parseCSV(text) {
  const lines = text.split(/\r?\n/)
  const headers = splitRow(lines[0])
  const rows = []
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    const values = splitRow(line)
    const obj = {}
    headers.forEach((h, idx) => { obj[h] = values[idx] ?? '' })
    rows.push(obj)
  }
  return rows
}

function splitRow(line) {
  const fields = []
  let field = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') { field += '"'; i++ }
      else if (ch === '"') { inQuotes = false }
      else { field += ch }
    } else {
      if (ch === '"') { inQuotes = true }
      else if (ch === ',') { fields.push(field); field = '' }
      else { field += ch }
    }
  }
  fields.push(field)
  return fields
}

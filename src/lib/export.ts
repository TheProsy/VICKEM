export interface CsvMetadata {
  farmName: string
  reportTitle: string
  dateRange: string
  formula?: string
}

function escapeCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value)
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`
  }
  return raw
}

export function buildCsv(
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>,
  meta: CsvMetadata
): string {
  const generatedAt = new Date().toISOString()
  const lines: string[] = [
    [escapeCell(meta.farmName), escapeCell(meta.reportTitle)].join(","),
    [escapeCell("Date range"), escapeCell(meta.dateRange)].join(","),
    [escapeCell("Generated at"), escapeCell(generatedAt)].join(","),
  ]
  if (meta.formula) {
    lines.push([escapeCell("Formula"), escapeCell(meta.formula)].join(","))
  }
  lines.push("")
  lines.push(headers.map(escapeCell).join(","))
  rows.forEach((row) => {
    lines.push(row.map(escapeCell).join(","))
  })
  return lines.join("\r\n")
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>,
  meta: CsvMetadata
): void {
  const csv = buildCsv(headers, rows, meta)
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/** Sample statement files for demo mode only. The real files come from GET /statements. */
import { format } from 'date-fns'
import type { FileResult, StatementInput } from '../../types'
import type { MockDb } from './db'

const NOTICE = 'DEMO DATA - NOT A REAL STATEMENT'

const safeCell = (value: string) => {
  const guarded = /^[=+\-@]/.test(value) ? `'${value}` : value
  return `"${guarded.replace(/"/g, '""')}"`
}

/** Minimal text PDF. Lines must be ASCII. */
function textPdf(lines: string[]): Blob {
  const perPage = 48
  const pages: string[][] = []
  for (let i = 0; i < lines.length; i += perPage) pages.push(lines.slice(i, i + perPage))
  const objects: string[] = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>']
  const kids: string[] = []
  for (const page of pages) {
    const text = page.map((l) => `(${l.replace(/[\\()]/g, '\\$&')}) '`).join('\n')
    const stream = `BT /F1 9 Tf 14 TL 40 800 Td\n${text}\nET`
    const pageId = objects.length + 1
    kids.push(`${pageId} 0 R`)
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${pageId + 1} 0 R >>`)
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`)
  }
  objects[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`

  let out = '%PDF-1.4\n'
  const offsets = objects.map((body, i) => {
    const offset = out.length
    out += `${i + 1} 0 obj\n${body}\nendobj\n`
    return offset
  })
  const xref = out.length
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  out += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return new Blob([out], { type: 'application/pdf' })
}

export function buildStatement(db: MockDb, userId: string, input: StatementInput): FileResult {
  const rows = db.transactions
    .filter((t) => t.userId === userId && t.currency === input.currency)
    .filter((t) => {
      const day = format(new Date(t.createdAt), 'yyyy-MM-dd')
      return day >= input.from && day <= input.to
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const table = rows.map((t) => [
    format(new Date(t.createdAt), 'yyyy-MM-dd HH:mm'), t.type, t.direction, t.amount, t.balanceAfter,
  ])
  const header = ['Date', 'Type', 'Direction', `Amount (${input.currency})`, 'Balance']
  const filename = `orthonik-DEMO-${input.currency}-${input.from}-to-${input.to}.${input.format}`

  if (input.format === 'csv') {
    const csv = [[NOTICE], header, ...table].map((row) => row.map(safeCell).join(',')).join('\r\n')
    return { filename, blob: new Blob([csv], { type: 'text/csv;charset=utf-8' }) }
  }
  const line = (c: string[]) => `${c[0]!.padEnd(18)}${c[1]!.padEnd(12)}${c[2]!.padEnd(10)}${c[3]!.padStart(16)}${c[4]!.padStart(18)}`
  return {
    filename,
    blob: textPdf([NOTICE, `Orthonik statement ${input.currency} ${input.from} to ${input.to}`, '', line(header), ...table.map(line)]),
  }
}

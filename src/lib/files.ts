/**
 * Real files in the browser: uploads are kept in IndexedDB (they survive a reload), and every
 * export builds a genuine file (CSV, JSON, XLSX, PDF, Word) that the browser downloads.
 * Nothing leaves the user's machine.
 */

export interface StoredFile {
  id: string;
  name: string;
  size: number;
  type: string;
}

const DB = 'dutro-files';
const STORE = 'files';

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const r = run(d.transaction(STORE, mode).objectStore(STORE));
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

/** Keep a picked file; returns its reference. */
export async function saveFile(file: File | Blob, name = (file as File).name ?? 'file'): Promise<StoredFile> {
  const id = `f-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  await tx('readwrite', (s) => s.put(file, id));
  return { id, name, size: file.size, type: file.type || guessType(name) };
}

export const loadFile = (id: string) => tx<Blob | undefined>('readonly', (s) => s.get(id));
export const deleteFile = (id: string) => tx('readwrite', (s) => s.delete(id));

/** Open the system file picker. Resolves null when the user cancels. */
export function pickFile(accept?: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    if (accept) input.accept = accept;
    input.style.display = 'none';
    input.onchange = () => {
      resolve(input.files?.[0] ?? null);
      input.remove();
    };
    input.addEventListener('cancel', () => {
      resolve(null);
      input.remove();
    });
    document.body.appendChild(input);
    input.click();
  });
}

export function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function guessType(name: string) {
  const ext = name.split('.').pop()?.toLowerCase();
  return (
    { pdf: 'application/pdf', csv: 'text/csv', json: 'application/json', txt: 'text/plain', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }[ext ?? ''] ?? 'application/octet-stream'
  );
}

/** Start a browser download of a blob. */
export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Download a stored upload. Seeded demo records have no stored bytes, so for those a small
 * placeholder document with the record's details is generated instead (same name and format).
 */
export async function downloadStored(ref: { id?: string; name: string }, details: string[] = []) {
  const blob = ref.id ? await loadFile(ref.id).catch(() => undefined) : undefined;
  if (blob) return downloadBlob(blob, ref.name);
  const ext = ref.name.split('.').pop()?.toLowerCase();
  downloadBlob(placeholderFor(ref.name, details), ext === 'docx' ? ref.name.replace(/\.docx$/, '.doc') : ext ? ref.name : `${ref.name}.txt`);
}

/* ---------------- CSV / JSON ---------------- */

type Cell = string | number | boolean | null | undefined;

export function makeCsv(rows: Cell[][]): Blob {
  const esc = (v: Cell) => {
    const s = v == null ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return new Blob(['﻿' + rows.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
}

export const exportCsv = (name: string, rows: Cell[][]) => downloadBlob(makeCsv(rows), name);
export const exportJson = (name: string, data: unknown) => downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), name);

/* ---------------- XLSX (minimal OOXML in an uncompressed zip) ---------------- */

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(b: Uint8Array) {
  let c = 0xffffffff;
  for (const x of b) c = CRC[(c ^ x) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zip(files: { name: string; data: string | Uint8Array }[]): Blob {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    parts.push(new Uint8Array(local.buffer), name, data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, data.length, true);
    cen.setUint32(24, data.length, true);
    cen.setUint16(28, name.length, true);
    cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const size = central.reduce((n, b) => n + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)] as BlobPart[], { type: 'application/zip' });
}

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function makeXlsx(rows: Cell[][], sheet = 'Sheet1'): Blob {
  const col = (i: number) => {
    let s = '';
    for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s;
    return s;
  };
  const body = rows
    .map(
      (r, ri) =>
        `<row r="${ri + 1}">${r
          .map((v, ci) => {
            const ref = `${col(ci)}${ri + 1}`;
            const style = ri === 0 ? ' s="1"' : '';
            return typeof v === 'number' ? `<c r="${ref}"${style}><v>${v}</v></c>` : `<c r="${ref}" t="inlineStr"${style}><is><t xml:space="preserve">${xml(v == null ? '' : String(v))}</t></is></c>`;
          })
          .join('')}</row>`,
    )
    .join('');
  const blob = zip([
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { name: 'xl/workbook.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xml(sheet.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0"/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>' },
    { name: 'xl/worksheets/sheet1.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>` },
  ]);
  return new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export const exportXlsx = (name: string, rows: Cell[][], sheet?: string) => downloadBlob(makeXlsx(rows, sheet), name);

/* ---------------- PDF (text report, Helvetica, A4, wraps and paginates) ---------------- */

export function makePdf(title: string, lines: string[]): Blob {
  const W = 595,
    H = 842,
    M = 50,
    size = 10,
    lead = 14,
    maxChars = 95;
  const ascii = (s: string) =>
    s
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[–—]/g, '-')
      .replace(/…/g, '...')
      .replace(/[·•]/g, '-')
      .replace(/[^\x20-\x7e]/g, '');
  const wrap = (s: string) => {
    const out: string[] = [];
    let cur = '';
    for (const w of ascii(s).split(' ')) {
      if ((cur + ' ' + w).trim().length > maxChars) {
        out.push(cur);
        cur = w;
      } else cur = (cur + ' ' + w).trim();
    }
    out.push(cur);
    return out;
  };
  const all = [title, '', ...lines].flatMap((l) => (l === '' ? [''] : wrap(l)));
  const perPage = Math.floor((H - 2 * M) / lead);
  const pages: string[][] = [];
  for (let i = 0; i < all.length; i += perPage) pages.push(all.slice(i, i + perPage));
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const objs: string[] = [];
  objs.push('<< /Type /Catalog /Pages 2 0 R >>');
  objs.push(`<< /Type /Pages /Kids [${pages.map((_, i) => `${4 + i * 2} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  pages.forEach((pl, pi) => {
    const text = pl.map((l, i) => `BT /F1 ${pi === 0 && i === 0 ? 14 : size} Tf ${M} ${H - M - i * lead} Td (${esc(l)}) Tj ET`).join('\n');
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + pi * 2} 0 R >>`);
    objs.push(`<< /Length ${text.length} >>\nstream\n${text}\nendstream`);
  });
  let out = '%PDF-1.4\n';
  const offs: number[] = [];
  objs.forEach((o, i) => {
    offs.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([out], { type: 'application/pdf' });
}

export const exportPdf = (name: string, title: string, lines: string[]) => downloadBlob(makePdf(title, lines), name);

/* ---------------- Word (HTML document that Word opens as .doc) ---------------- */

export function makeWord(title: string, blocks: { heading?: string; text?: string; table?: Cell[][] }[]): Blob {
  const h = (s: Cell) => xml(s == null ? '' : String(s));
  const body = blocks
    .map((b) =>
      [
        b.heading ? `<h2>${h(b.heading)}</h2>` : '',
        b.text ? b.text.split('\n').map((p) => `<p>${h(p)}</p>`).join('') : '',
        b.table ? `<table border="1" cellspacing="0" cellpadding="4">${b.table.map((r, i) => `<tr>${r.map((c) => (i === 0 ? `<th>${h(c)}</th>` : `<td>${h(c)}</td>`)).join('')}</tr>`).join('')}</table>` : '',
      ].join(''),
    )
    .join('');
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${h(title)}</title><style>body{font-family:Arial;font-size:11pt}th{background:#eee}</style></head><body><h1>${h(title)}</h1>${body}</body></html>`;
  return new Blob(['﻿' + html], { type: 'application/msword' });
}

export const exportWord = (name: string, title: string, blocks: Parameters<typeof makeWord>[1]) => downloadBlob(makeWord(title, blocks), name);

/** Encode a stored file into a form value, and back. */
export const fileValue = (f: StoredFile) => JSON.stringify(f);
export function parseFileValue(v: string | undefined): StoredFile | null {
  if (!v) return null;
  try {
    const f = JSON.parse(v) as StoredFile;
    return f && f.id && f.name ? f : null;
  } catch {
    return null;
  }
}

/** Zip several stored or generated files into one archive and download it. */
export async function downloadZip(name: string, entries: { name: string; ref?: { id?: string; name: string }; details?: string[] }[]) {
  const used = new Set<string>();
  const files: { name: string; data: Uint8Array }[] = [];
  for (const e of entries) {
    const stored = e.ref?.id ? await loadFile(e.ref.id).catch(() => undefined) : undefined;
    const blob = stored ?? placeholderFor(e.ref?.name ?? e.name, e.details ?? []);
    let n = e.name;
    for (let i = 2; used.has(n); i++) n = e.name.replace(/(\.[^.]+)?$/, ` (${i})$1`);
    used.add(n);
    files.push({ name: n, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  downloadBlob(zip(files), name);
}

function placeholderFor(name: string, details: string[]): Blob {
  const ext = name.split('.').pop()?.toLowerCase();
  const lines = [name, '', ...details, '', 'Sample document from the demo data set.'];
  if (ext === 'pdf') return makePdf(name, lines);
  if (ext === 'xlsx') return makeXlsx([['Field', 'Value'], ...details.map((d) => d.split(': '))]);
  if (ext === 'doc' || ext === 'docx') return makeWord(name, [{ text: lines.join('\n') }]);
  return new Blob([lines.join('\n')], { type: 'text/plain' });
}

/** Evidence type guessed from a file name, for "Auto-detect from file". */
export function detectEvidenceType(name: string) {
  const n = name.toLowerCase();
  if (/certif|iso|soc ?2/.test(n)) return 'Certificate';
  if (/polic|procedure|standard|sop/.test(n)) return 'Policy';
  if (/dpa|msa|contract|agreement|nda|scc/.test(n)) return 'Contract';
  if (/assess|dpia|pia|audit/.test(n)) return 'Assessment';
  if (/log|\.log$/.test(n)) return 'Log';
  if (/\.(xlsx|xls|csv)$/.test(n)) return 'Spreadsheet';
  return 'Report';
}

/* ---------------- Reading spreadsheets (.csv and .xlsx) ---------------- */

async function unzip(buf: ArrayBuffer): Promise<Record<string, Uint8Array>> {
  const v = new DataView(buf);
  let end = buf.byteLength - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('Not a zip file');
  const count = v.getUint16(end + 10, true);
  let p = v.getUint32(end + 16, true);
  const out: Record<string, Uint8Array> = {};
  const dec = new TextDecoder();
  for (let i = 0; i < count; i++) {
    const method = v.getUint16(p + 10, true);
    const csize = v.getUint32(p + 20, true);
    const nlen = v.getUint16(p + 28, true);
    const xlen = v.getUint16(p + 30, true);
    const clen = v.getUint16(p + 32, true);
    const local = v.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(buf, p + 46, nlen));
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    const raw = new Uint8Array(buf, start, csize);
    if (method === 0) out[name] = raw;
    else if (method === 8) out[name] = new Uint8Array(await new Response(new Blob([raw as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    p += 46 + nlen + xlen + clen;
  }
  return out;
}

/** Read the first sheet of an .xlsx, or a .csv, into rows of text. */
export async function readSpreadsheet(file: Blob, name: string): Promise<string[][]> {
  const { parseCsv } = await import('./exports');
  if (!/\.xlsx$/i.test(name)) return parseCsv(await file.text());
  const z = await unzip(await file.arrayBuffer());
  const dec = new TextDecoder();
  const doc = (n: string) => (z[n] ? new DOMParser().parseFromString(dec.decode(z[n]), 'application/xml') : null);
  const shared = Array.from(doc('xl/sharedStrings.xml')?.getElementsByTagName('si') ?? []).map((si) => Array.from(si.getElementsByTagName('t')).map((t) => t.textContent ?? '').join(''));
  const sheetName = Object.keys(z).filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];
  const sheet = sheetName ? doc(sheetName) : null;
  if (!sheet) return [];
  const colIdx = (ref: string) => ref.replace(/\d+/g, '').split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
  return Array.from(sheet.getElementsByTagName('row'))
    .map((row) => {
      const cells: string[] = [];
      Array.from(row.getElementsByTagName('c')).forEach((c) => {
        const t = c.getAttribute('t');
        const val = t === 's' ? shared[Number(c.getElementsByTagName('v')[0]?.textContent)] ?? '' : t === 'inlineStr' ? Array.from(c.getElementsByTagName('t')).map((x) => x.textContent).join('') : c.getElementsByTagName('v')[0]?.textContent ?? '';
        cells[colIdx(c.getAttribute('r') ?? 'A')] = val.trim();
      });
      return Array.from(cells, (x) => x ?? '');
    })
    .filter((r) => r.some(Boolean));
}

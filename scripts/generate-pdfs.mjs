// Build-time recipe PDFs: one per recipe into dist/print-pdf/<slug>.pdf
// Pure Node PDF writer (Helvetica core fonts) + sharp for WebP -> JPEG.
import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const recipes = JSON.parse(readFileSync(path.join(root, 'src/data/recipes.json'), 'utf8'));
const outDir = path.join(root, 'dist/print-pdf');
mkdirSync(outDir, { recursive: true });

const fmtTime = m => { if (m < 60) return `${m} mins`; const h = Math.floor(m / 60), rem = m % 60; const hr = `${h} ${h === 1 ? 'hr' : 'hrs'}`; return rem ? `${hr} ${rem} ${rem === 1 ? 'min' : 'mins'}` : hr; };
const fmtQty = q => {
  if (q === null || q === undefined) return '';
  const whole = Math.floor(q), rem = Math.round((q - whole) * 100) / 100;
  const frac = { 0.25: '1/4', 0.33: '1/3', 0.5: '1/2', 0.67: '2/3', 0.75: '3/4' }[rem];
  if (frac) return whole ? `${whole} ${frac}` : frac;
  return String(Math.round(q * 100) / 100);
};
const totalTime = r => r.prep + r.cook + (r.inactive || 0);

// WinAnsi-safe text
const clean = s => String(s ?? '')
  .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
  .replace(/\u2013/g, '-').replace(/\u2014/g, '-').replace(/\u2026/g, '...')
  .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
const esc = s => clean(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

const PAGE_W = 612, PAGE_H = 792, M = 48, WIDTH = PAGE_W - M * 2;
const YELLOW = '0.957 0.706 0.102', CHARCOAL = '0.122 0.141 0.129', CREAM = '1 0.984 0.949', GREY = '0.42 0.45 0.43';

function wrap(text, size, bold = false) {
  const max = Math.floor(WIDTH / (size * (bold ? 0.54 : 0.5)));
  const words = clean(text).split(/\s+/).filter(Boolean);
  const lines = []; let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max && line) { lines.push(line); line = w; }
    else line = (line + ' ' + w).trim();
  }
  if (line) lines.push(line);
  return lines;
}

async function makePdf(r) {
  const imgPath = path.join(root, 'public/images/recipes', `${r.slug}-top.webp`);
  let jpeg = null, iw = 900, ih = 600;
  if (existsSync(imgPath)) {
    jpeg = await sharp(imgPath).resize(900, 600, { fit: 'cover' }).jpeg({ quality: 82 }).toBuffer();
  }
  const pages = []; let ops = []; let y = PAGE_H - M;
  const newPage = () => { pages.push(ops); ops = []; y = PAGE_H - M; header(); };
  function header() {
    ops.push(`${YELLOW} rg 0 ${PAGE_H - 26} ${PAGE_W} 26 re f`);
    ops.push(`BT /F2 10 Tf ${CHARCOAL} rg ${M} ${PAGE_H - 18} Td (Easy Chicken Recipes) Tj ET`);
    ops.push(`BT /F1 8 Tf ${CHARCOAL} rg ${PAGE_W - M - 150} ${PAGE_H - 18} Td (easychickenrecipes.us) Tj ET`);
    y = PAGE_H - 52;
  }
  const ensure = h => { if (y - h < M + 24) newPage(); };
  function text(str, { size = 11, bold = false, color = CHARCOAL, leading = 1.45, gap = 6, indent = 0 } = {}) {
    for (const line of wrap(str, size, bold)) {
      ensure(size * leading);
      ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${color} rg ${M + indent} ${y} Td (${esc(line)}) Tj ET`);
      y -= size * leading;
    }
    y -= gap;
  }
  function heading(str) {
    ensure(30); y -= 6;
    ops.push(`${YELLOW} rg ${M} ${y - 3} 26 3 re f`);
    y -= 16; text(str, { size: 15, bold: true, gap: 4 });
  }

  header();
  text(r.title, { size: 24, bold: true, leading: 1.2, gap: 2 });
  text(`By Izabela Jan  |  ${r.course}  |  ${r.cuisine}  |  ${r.difficulty}`, { size: 10, color: GREY, gap: 4 });
  text(r.cardSummary || r.description, { size: 11, gap: 10 });
  if (jpeg) {
    const w = WIDTH, h = Math.round(w * ih / iw * 0.62);
    ensure(h + 12);
    ops.push(`q ${w} 0 0 ${h} ${M} ${y - h} cm /Im1 Do Q`);
    y -= h + 12;
  }
  // meta box
  const meta = [
    `Prep: ${fmtTime(r.prep)}`,
    r.cook > 0 ? `Cook: ${fmtTime(r.cook)}` : 'Cook: No cooking',
    ...(r.inactive > 0 ? [`${r.inactiveLabel || 'Inactive'}: ${fmtTime(r.inactive)}`] : []),
    `Total: ${fmtTime(totalTime(r))}`,
    `Servings: ${r.servings}`,
  ].join('    ');
  ensure(34);
  ops.push(`${CREAM} rg ${M} ${y - 24} ${WIDTH} 32 re f`);
  ops.push(`${YELLOW} rg ${M} ${y - 24} 4 32 re f`);
  ops.push(`BT /F2 10.5 Tf ${CHARCOAL} rg ${M + 14} ${y - 12} Td (${esc(meta)}) Tj ET`);
  y -= 40;

  heading('Ingredients');
  for (const g of r.ingredientGroups) {
    if (r.ingredientGroups.length > 1 || g.name) text(g.name, { size: 11, bold: true, gap: 2 });
    for (const i of g.items) {
      const line = `${fmtQty(i.qty)} ${i.unit || ''} ${i.name}`.replace(/\s+/g, ' ').trim();
      text(`-  ${line}`, { size: 11, gap: 1, indent: 10, leading: 1.35 });
    }
    y -= 4;
  }
  text('Basic pantry staples like salt, pepper, oil and water are listed for clarity but do not count toward the 10 ingredients or less badge.', { size: 9, color: GREY, gap: 2 });
  if (r.equipment?.length) text(`Equipment: ${r.equipment.join(', ')}`, { size: 10, gap: 2 });

  heading('Instructions');
  r.steps.forEach((s, idx) => {
    text(`${idx + 1}.  ${s.text}`, { size: 11, gap: 2, leading: 1.45 });
    if (s.tip) text(`Cook's Tip: ${s.tip}`, { size: 10, color: GREY, indent: 16, gap: 4 });
  });

  heading('Notes');
  text(r.notes, { size: 11 });
  heading('Make-Ahead and Storage');
  text(r.storage, { size: 11 });
  pages.push(ops);

  // Assemble PDF objects
  const objects = [];
  const add = body => { objects.push(body); return objects.length; };
  const fontReg = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontBold = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  let imageObj = null;
  if (jpeg) imageObj = add({ stream: jpeg, dict: `<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>` });
  const pageObjs = [];
  pages.forEach((pageOps, idx) => {
    const footer = [
      `BT /F1 8 Tf ${GREY} rg ${M} 34 Td (${esc(`https://easychickenrecipes.us/${r.slug}/`)}) Tj ET`,
      `BT /F1 8 Tf ${GREY} rg ${PAGE_W - M - 60} 34 Td (Page ${idx + 1} of ${pages.length}) Tj ET`,
    ];
    const content = Buffer.from([...pageOps, ...footer].join('\n'), 'latin1');
    const comp = deflateSync(content);
    const contentObj = add({ stream: comp, dict: `<< /Length ${comp.length} /Filter /FlateDecode >>` });
    pageObjs.push({ contentObj });
  });
  const pagesObjNum = objects.length + pageObjs.length + 1;
  const pageNums = pageObjs.map(({ contentObj }) => add(
    `<< /Type /Page /Parent ${pagesObjNum} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Contents ${contentObj} 0 R /Resources << /Font << /F1 ${fontReg} 0 R /F2 ${fontBold} 0 R >> ${imageObj ? `/XObject << /Im1 ${imageObj} 0 R >>` : ''} >> >>`));
  const pagesObj = add(`<< /Type /Pages /Kids [${pageNums.map(n => `${n} 0 R`).join(' ')}] /Count ${pageNums.length} >>`);
  const infoObj = add(`<< /Title (${esc(r.title)}) /Author (Izabela Jan) /Creator (Easy Chicken Recipes) >>`);
  const catalog = add(`<< /Type /Catalog /Pages ${pagesObj} 0 R >>`);

  const chunks = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1')];
  const offsets = [0]; let pos = chunks[0].length;
  objects.forEach((body, i) => {
    offsets.push(pos);
    const head = Buffer.from(`${i + 1} 0 obj\n`, 'latin1');
    let buf;
    if (typeof body === 'string') buf = Buffer.concat([head, Buffer.from(body + '\nendobj\n', 'latin1')]);
    else buf = Buffer.concat([head, Buffer.from(body.dict + '\nstream\n', 'latin1'), body.stream, Buffer.from('\nendstream\nendobj\n', 'latin1')]);
    chunks.push(buf); pos += buf.length;
  });
  const xrefPos = pos;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  xref += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${infoObj} 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, 'latin1'));
  const pdf = Buffer.concat(chunks);
  writeFileSync(path.join(outDir, `${r.slug}.pdf`), pdf);
  return pdf.length;
}

let total = 0;
for (const r of recipes) total += await makePdf(r);
console.log(`Generated ${recipes.length} recipe PDFs in dist/print-pdf (${(total / 1048576).toFixed(1)} MB total, avg ${Math.round(total / recipes.length / 1024)} KB)`);

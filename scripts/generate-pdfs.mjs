// Build-time PDFs: 1-page recipe PDFs (thumbnail only) + 2-page meal planner.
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
const clean = s => String(s ?? '')
  .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
  .replace(/\u2013/g, '-').replace(/\u2014/g, '-').replace(/\u2026/g, '...')
  .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
const esc = s => clean(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

const PW = 612, PH = 792, M = 36, W = PW - M * 2;
const YELLOW = '0.957 0.706 0.102', CHARCOAL = '0.122 0.141 0.129', CREAM = '1 0.984 0.949', GREY = '0.42 0.45 0.43', LINE = '0.92 0.90 0.86';

function wrap(text, width, size, bold = false) {
  const max = Math.max(8, Math.floor(width / (size * (bold ? 0.535 : 0.485))));
  const words = clean(text).split(/\s+/).filter(Boolean);
  const lines = []; let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max && line) { lines.push(line); line = w; }
    else line = (line + ' ' + w).trim();
  }
  if (line) lines.push(line);
  return lines;
}

// Generic multi-page PDF assembler. pages: array of ops arrays.
function assemble(pages, { title, jpeg = null, iw = 360, ih = 270, footerLeft = '' }) {
  const objects = [];
  const add = body => { objects.push(body); return objects.length; };
  const fontReg = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontBold = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  let imageObj = null;
  if (jpeg) imageObj = add({ stream: jpeg, dict: `<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>` });
  const contentNums = pages.map((ops, idx) => {
    const footer = [
      `BT /F1 7.5 Tf ${GREY} rg ${M} 26 Td (${esc(footerLeft)}) Tj ET`,
      ...(pages.length > 1 ? [`BT /F1 7.5 Tf ${GREY} rg ${PW - M - 52} 26 Td (Page ${idx + 1} of ${pages.length}) Tj ET`] : []),
    ];
    const comp = deflateSync(Buffer.from([...ops, ...footer].join('\n'), 'latin1'));
    return add({ stream: comp, dict: `<< /Length ${comp.length} /Filter /FlateDecode >>` });
  });
  const pagesObjNum = objects.length + contentNums.length + 1;
  const pageNums = contentNums.map(c => add(
    `<< /Type /Page /Parent ${pagesObjNum} 0 R /MediaBox [0 0 ${PW} ${PH}] /Contents ${c} 0 R /Resources << /Font << /F1 ${fontReg} 0 R /F2 ${fontBold} 0 R >> ${imageObj ? `/XObject << /Im1 ${imageObj} 0 R >>` : ''} >> >>`));
  const pagesObj = add(`<< /Type /Pages /Kids [${pageNums.map(n => `${n} 0 R`).join(' ')}] /Count ${pageNums.length} >>`);
  const infoObj = add(`<< /Title (${esc(title)}) /Author (Izabela Jan) /Creator (Easy Chicken Recipes) >>`);
  const catalog = add(`<< /Type /Catalog /Pages ${pagesObj} 0 R >>`);
  const chunks = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1')];
  const offsets = [0]; let pos = chunks[0].length;
  objects.forEach((body, i) => {
    offsets.push(pos);
    const head = Buffer.from(`${i + 1} 0 obj\n`, 'latin1');
    const buf = typeof body === 'string'
      ? Buffer.concat([head, Buffer.from(body + '\nendobj\n', 'latin1')])
      : Buffer.concat([head, Buffer.from(body.dict + '\nstream\n', 'latin1'), body.stream, Buffer.from('\nendstream\nendobj\n', 'latin1')]);
    chunks.push(buf); pos += buf.length;
  });
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  xref += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${infoObj} 0 R >>\nstartxref\n${pos}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, 'latin1'));
  return Buffer.concat(chunks);
}

function header(ops) {
  ops.push(`${YELLOW} rg 0 ${PH - 24} ${PW} 24 re f`);
  ops.push(`BT /F2 10 Tf ${CHARCOAL} rg ${M} ${PH - 16} Td (Easy Chicken Recipes) Tj ET`);
  ops.push(`BT /F1 8 Tf ${CHARCOAL} rg ${PW - M - 132} ${PH - 16} Td (easychickenrecipes.us) Tj ET`);
  return PH - 44;
}

// Column writer: returns new y. Throws if below limit.
function colText(ops, str, x, y, width, { size = 9.5, bold = false, color = CHARCOAL, leading = 1.32, gap = 4, limit = 40 } = {}) {
  for (const line of wrap(str, width, size, bold)) {
    if (y < limit) throw new Error('overflow');
    ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${color} rg ${x} ${y} Td (${esc(line)}) Tj ET`);
    y -= size * leading;
  }
  return y - gap;
}
function colHeading(ops, str, x, y, width) {
  ops.push(`${YELLOW} rg ${x} ${y + 2} 22 2.5 re f`);
  return colText(ops, str, x, y - 12, width, { size: 12.5, bold: true, gap: 3 });
}

async function recipePdf(r) {
  const imgPath = path.join(root, 'public/images/recipes', `${r.slug}-top.webp`);
  let jpeg = null;
  if (existsSync(imgPath)) jpeg = await sharp(imgPath).resize(360, 270, { fit: 'cover' }).jpeg({ quality: 80 }).toBuffer();

  // Try largest readable layout first, shrink only if needed (floor 9pt body).
  for (const body of [9.8, 9.5, 9.2, 9]) {
    try {
      const ops = [];
      let y = header(ops);
      const thumbW = 115, thumbH = 86; // ~1.6 inch wide thumbnail
      const titleW = W - thumbW - 14;
      let ty = colText(ops, r.title, M, y, titleW, { size: 19, bold: true, leading: 1.15, gap: 2 });
      ty = colText(ops, `By Izabela Jan  |  ${r.course}  |  ${r.cuisine}  |  ${r.difficulty}`, M, ty, titleW, { size: 9, color: GREY, gap: 3 });
      ty = colText(ops, r.cardSummary || r.description, M, ty, titleW, { size: body, leading: 1.3, gap: 0 });
      if (jpeg) ops.push(`q ${thumbW} 0 0 ${thumbH} ${PW - M - thumbW} ${y - thumbH + 14} cm /Im1 Do Q`);
      y = Math.min(ty, y - thumbH + 8) - 8;

      const meta = [
        `Prep: ${fmtTime(r.prep)}`,
        r.cook > 0 ? `Cook: ${fmtTime(r.cook)}` : 'Cook: No cooking',
        ...(r.inactive > 0 ? [`${r.inactiveLabel || 'Inactive'}: ${fmtTime(r.inactive)}`] : []),
        `Total: ${fmtTime(totalTime(r))}`,
        `Servings: ${r.servings}`,
      ].join('     ');
      ops.push(`${CREAM} rg ${M} ${y - 20} ${W} 26 re f`);
      ops.push(`${YELLOW} rg ${M} ${y - 20} 4 26 re f`);
      ops.push(`BT /F2 10 Tf ${CHARCOAL} rg ${M + 12} ${y - 9} Td (${esc(meta)}) Tj ET`);
      y -= 34;

      const leftW = 178, rightX = M + leftW + 20, rightW = W - leftW - 20;
      ops.push(`${LINE} RG 0.7 w ${M + leftW + 10} ${y + 6} m ${M + leftW + 10} 44 l S`);

      let ly = colHeading(ops, 'Ingredients', M, y, leftW);
      for (const g of r.ingredientGroups) {
        if (r.ingredientGroups.length > 1 || g.name) ly = colText(ops, g.name, M, ly, leftW, { size: body, bold: true, gap: 1 });
        for (const i of g.items) {
          const line = `${fmtQty(i.qty)} ${i.unit || ''} ${i.name}`.replace(/\s+/g, ' ').trim();
          ly = colText(ops, `-  ${line}`, M + 6, ly, leftW - 6, { size: body, gap: 0.5, leading: 1.28 });
        }
        ly -= 3;
      }
      ly = colText(ops, 'Pantry staples (salt, pepper, oil, water) are listed for clarity and do not count toward the ingredient badge.', M, ly, leftW, { size: 8.5, color: GREY, gap: 4 });
      if (r.equipment?.length) ly = colText(ops, `Equipment: ${r.equipment.join(', ')}`, M, ly, leftW, { size: 9, gap: 0 });

      let ry = colHeading(ops, 'Instructions', rightX, y, rightW);
      r.steps.forEach((s, idx) => {
        ry = colText(ops, `${idx + 1}.  ${s.text}`, rightX, ry, rightW, { size: body, gap: 2, leading: 1.32 });
        if (s.tip) ry = colText(ops, `Cook's Tip: ${s.tip}`, rightX + 12, ry, rightW - 12, { size: 9, color: GREY, gap: 3, leading: 1.28 });
      });
      ry = colHeading(ops, 'Notes', rightX, ry - 2, rightW);
      ry = colText(ops, r.notes, rightX, ry, rightW, { size: body, gap: 2 });
      ry = colHeading(ops, 'Make-Ahead and Storage', rightX, ry - 2, rightW);
      ry = colText(ops, r.storage, rightX, ry, rightW, { size: body, gap: 0 });
      if (ly < 40 || ry < 40) throw new Error('overflow');

      const pdf = assemble([ops], { title: r.title, jpeg, footerLeft: `https://easychickenrecipes.us/${r.slug}/` });
      writeFileSync(path.join(outDir, `${r.slug}.pdf`), pdf);
      return { bytes: pdf.length, body };
    } catch (e) {
      if (e.message !== 'overflow' || body === 9) throw new Error(`${r.slug}: does not fit 1 page at 9pt (${e.message})`);
    }
  }
}

function mealPlannerPdf() {
  const pages = [];
  // Page 1: weekly grid + shopping list
  let ops = []; let y = header(ops);
  y = colText(ops, 'Weekly Chicken Meal Planner', M, y, W, { size: 22, bold: true, gap: 2 });
  y = colText(ops, 'Plan easy chicken dinners for the week. Most recipes use 10 ingredients or fewer, excluding pantry staples.', M, y, W, { size: 10, color: GREY, gap: 10 });
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const colW = [86, 227, 227];
  const rowH = 58;
  // header row
  ops.push(`${YELLOW} rg ${M} ${y - 20} ${W} 22 re f`);
  ['Day', 'Lunch', 'Dinner'].forEach((h, i) => {
    const x = M + colW.slice(0, i).reduce((a, b) => a + b, 0) + 8;
    ops.push(`BT /F2 10.5 Tf ${CHARCOAL} rg ${x} ${y - 13} Td (${h}) Tj ET`);
  });
  y -= 22;
  days.forEach((d, ri) => {
    const top = y - ri * rowH;
    if (ri % 2 === 0) ops.push(`${CREAM} rg ${M} ${top - rowH} ${W} ${rowH} re f`);
    ops.push(`${LINE} RG 0.7 w ${M} ${top - rowH} m ${M + W} ${top - rowH} l S`);
    ops.push(`BT /F2 10.5 Tf ${CHARCOAL} rg ${M + 8} ${top - 22} Td (${d}) Tj ET`);
    [1, 2].forEach(ci => {
      const x = M + colW.slice(0, ci).reduce((a, b) => a + b, 0);
      ops.push(`${LINE} RG 0.7 w ${x} ${top} m ${x} ${top - rowH} l S`);
      for (let l = 1; l <= 2; l++) ops.push(`${LINE} RG 0.5 w ${x + 8} ${top - l * 20 - 6} m ${x + colW[ci] - 8} ${top - l * 20 - 6} l S`);
    });
  });
  y -= days.length * rowH + 16;
  y = colHeading(ops, 'Shopping List', M, y, W);
  const cats = ['Chicken', 'Produce', 'Dairy and Eggs', 'Pantry', 'Frozen', 'Other'];
  const cw = (W - 20) / 3;
  cats.forEach((c, i) => {
    const x = M + (i % 3) * (cw + 10);
    let cy = y - Math.floor(i / 3) * 108;
    cy = colText(ops, c, x, cy, cw, { size: 10.5, bold: true, gap: 4 });
    for (let l = 0; l < 4; l++) {
      ops.push(`${LINE} RG 0.6 w ${x} ${cy - 4} m ${x + cw} ${cy - 4} l S`);
      cy -= 18;
    }
  });
  pages.push(ops);

  // Page 2: ideas + prep notes
  ops = []; y = header(ops);
  y = colText(ops, 'Easy Chicken Ideas for the Week', M, y, W, { size: 22, bold: true, gap: 2 });
  y = colText(ops, 'Pick one idea per night, write it in the planner, and shop once. Full recipes at easychickenrecipes.us', M, y, W, { size: 10, color: GREY, gap: 12 });
  const ideas = [
    ['30 Minutes or Less', 'Marry Me Chicken, Chicken Piccata, Garlic Butter Chicken Bites, Chicken Fajitas'],
    ['Air Fryer', 'Air Fryer Chicken Thighs, Lemon Pepper Wings, Honey Garlic Chicken Bites, Buffalo Tenders'],
    ['Sheet Pan', 'Sheet Pan Fajita Chicken Bowls, Honey Mustard Chicken and Potatoes, Lemon Pepper Thighs'],
    ['Slow Cooker', 'Crockpot Ranch Chicken, White Chicken Chili, BBQ Pulled Chicken, Butter Chicken'],
    ['One Pot', 'Tuscan Chicken and Orzo, Chicken Jambalaya, Creamy Chicken Orzo, Chicken Alfredo Pasta'],
    ['Game Day', 'Buffalo Wings, Garlic Parmesan Wings, Buffalo Chicken Dip, Chicken Tinga Tacos'],
  ];
  const iw2 = (W - 16) / 2;
  ideas.forEach(([h, t], i) => {
    const x = M + (i % 2) * (iw2 + 16);
    let cy = y - Math.floor(i / 2) * 92;
    ops.push(`${CREAM} rg ${x} ${cy - 72} ${iw2} 80 re f`);
    ops.push(`${YELLOW} rg ${x} ${cy - 72} 4 80 re f`);
    cy = colText(ops, h, x + 14, cy - 4, iw2 - 24, { size: 12, bold: true, gap: 3 });
    colText(ops, t, x + 14, cy, iw2 - 24, { size: 9.8, gap: 0 });
  });
  y -= 3 * 92 + 14;
  y = colHeading(ops, 'Prep and Storage Notes', M, y, W);
  const notes = [
    'Cook chicken to an internal temperature of 165°F at the thickest part. Use a meat thermometer.',
    'Refrigerate leftovers within 2 hours and use within 3-4 days. Reheat to 165°F.',
    'Never reheat leftovers in a slow cooker. Use the stovetop, microwave, or oven.',
    'Marinades and chill time count in total time, so plan the start time, not just the cook time.',
    'Freeze raw chicken in marinade for an easy future dinner. Thaw in the fridge overnight.',
  ];
  for (const n of notes) y = colText(ops, `-  ${n}`, M + 6, y, W - 6, { size: 10, gap: 3 });
  y -= 6;
  y = colHeading(ops, 'Notes', M, y, W);
  for (let l = 0; l < 6; l++) {
    ops.push(`${LINE} RG 0.6 w ${M} ${y - 6} m ${M + W} ${y - 6} l S`);
    y -= 24;
  }
  pages.push(ops);

  const pdf = assemble(pages, { title: 'Weekly Chicken Meal Planner', footerLeft: 'https://easychickenrecipes.us/' });
  writeFileSync(path.join(root, 'dist/meal-planner.pdf'), pdf);
  return pdf.length;
}

let total = 0; const fontUse = {};
for (const r of recipes) {
  const { bytes, body } = await recipePdf(r);
  total += bytes; fontUse[body] = (fontUse[body] || 0) + 1;
}
const planner = mealPlannerPdf();
console.log(`Generated ${recipes.length} 1-page recipe PDFs in dist/print-pdf (${(total / 1048576).toFixed(1)} MB total, avg ${Math.round(total / recipes.length / 1024)} KB, body font sizes ${JSON.stringify(fontUse)})`);
console.log(`Meal planner: 2 pages, ${Math.round(planner / 1024)} KB`);

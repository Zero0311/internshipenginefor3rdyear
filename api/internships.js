import fs from 'fs';
import path from 'path';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') { field += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { field += ch; }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i++;
      row.push(field.trim());
      if (row.some(c => c.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some(c => c.length > 0)) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = cols[idx] || ''; });
    return obj;
  });
}

function normalizeRole(obj, idx) {
  const stack = String(obj.stack || obj.skills || '').split(/[;|,]/).map(s => s.trim()).filter(Boolean);
  const wmRaw = String(obj.workmode || obj.mode || 'On-site').toLowerCase();
  const workMode = wmRaw.includes('remote') ? 'Remote' : (wmRaw.includes('hybrid') ? 'Hybrid' : 'On-site');
  const statedRaw = String(obj.stated || 'true').toLowerCase();
  return {
    id: obj.id || `sheet-${idx}`,
    company: obj.company || '',
    title: obj.title || obj.role || '',
    category: obj.category || obj.track || 'Software',
    subrole: obj.subrole || obj.specialization || '',
    cycle: obj.cycle || obj.season || 'Winter / Off-Cycle 2026–27',
    stated: statedRaw !== 'false' && statedRaw !== '0' && statedRaw !== 'no',
    location: obj.location || 'India',
    workMode,
    stipend: obj.stipend || obj.pay || '—',
    posted: obj.posted || obj.date || new Date().toISOString().slice(0, 10),
    stack: stack.length ? stack : [obj.category || 'Software'],
    notes: obj.notes || '',
    source: obj.source || 'Google Sheet',
    url: obj.url || obj.applyurl || '#'
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
  res.setHeader('Access-Control-Allow-Origin', '*');

  const seedPath = path.join(process.cwd(), 'data', 'internships.json');
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));

  let roles = seed.roles;
  let radar = seed.radar;
  let source = 'data/internships.json';

  const sheetCsvUrl = process.env.SHEET_CSV_URL || 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQqvNGhdeyCjkRZJwgaJpqu7VFVtxK9RTcYtd6Vm62uD6qbzMXM4AXFQVmsKkCZE0DN_Gha55mDoi0d/pub?gid=0&single=true&output=csv';
  if (sheetCsvUrl) {
    try {
      const r = await fetch(sheetCsvUrl);
      if (r.ok) {
        const parsed = parseCsv(await r.text())
          .map((o, i) => normalizeRole(o, i))
          .filter(o => o.company && o.title);
        if (parsed.length) {
          roles = parsed;
          source = 'google-sheet-csv';
        }
      }
    } catch (e) {
      // Fall back to seed JSON
    }
  }

  const radarCsvUrl = process.env.RADAR_CSV_URL || 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQqvNGhdeyCjkRZJwgaJpqu7VFVtxK9RTcYtd6Vm62uD6qbzMXM4AXFQVmsKkCZE0DN_Gha55mDoi0d/pub?gid=1&single=true&output=csv';
  if (radarCsvUrl) {
    try {
      const rr = await fetch(radarCsvUrl);
      if (rr.ok) {
        const parsedRadar = parseCsv(await rr.text())
          .map(o => ({
            company: o.company || '',
            track: o.track || 'Software',
            lastDrop: o.lastdrop || '',
            window: o.window || '',
            confidence: o.confidence || 'rolling',
            status: o.status || 'Waiting'
          }))
          .filter(o => o.company);
        if (parsedRadar.length) radar = parsedRadar;
      }
    } catch (e) {
      // Fall back to seed radar
    }
  }

  return res.status(200).json({
    updatedAt: new Date().toISOString(),
    source,
    roles,
    radar
  });
}

// Zamienia eksport CSV tabeli „ranking” z Supabase na plik SQL dla D1.
// Użycie:  node tools/csv-to-sql.mjs ranking_rows.csv > import.sql
//          npx wrangler d1 execute carroburg-ranking --remote --file import.sql
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('Podaj plik CSV.'); process.exit(1); }
const text = readFileSync(file, 'utf8').replace(/^﻿/, '');

function parseCSV(s) {
  const rows = []; let row = []; let cur = ''; let q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"' && s[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(cur); rows.push(row); row = []; cur = '';
    } else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(v => v !== ''));
}

const [header, ...data] = parseCSV(text);
const col = n => header.indexOf(n);
for (const n of ['name', 'kills', 'breached', 'hp', 'time_s']) {
  if (col(n) < 0) { console.error(`Brak kolumny „${n}” w CSV.`); process.exit(1); }
}
const str = v => `'${String(v).replace(/'/g, "''")}'`;
const int = v => (Number.isFinite(parseInt(v, 10)) ? parseInt(v, 10) : 0);
const iso = v => { const d = new Date(v); return isNaN(d) ? null : d.toISOString(); };

const out = [];
for (const r of data) {
  const created = col('created_at') >= 0 ? iso(r[col('created_at')]) : null;
  const vals = [str(r[col('name')].slice(0, 20)), int(r[col('kills')]), int(r[col('breached')]),
    int(r[col('hp')]), int(r[col('time_s')]), created ? str(created) : "strftime('%Y-%m-%dT%H:%M:%fZ','now')"];
  out.push(`INSERT INTO ranking (name, kills, breached, hp, time_s, created_at) VALUES (${vals.join(', ')});`);
}
console.log(out.join('\n'));
console.error(`Przygotowano ${out.length} wpisów.`);

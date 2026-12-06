/* Ranking Obrony Carroburga — Cloudflare Worker + D1.
   Zastępuje REST API Supabase. Endpointy:
     GET  /top?limit=20                 → najlepsze wyniki
     GET  /place?kills=&hp=&time_s=     → miejsce danego wyniku (1 = najlepszy)
     POST /submit  {name,kills,breached,hp,time_s} → zapisany wpis
   Kolejność: więcej pokonanych → więcej HP → krótszy czas → wcześniejszy wpis. */

const FIELDS = 'id, name, kills, breached, hp, time_s, created_at';
const ORDER = 'kills DESC, hp DESC, time_s ASC, created_at ASC';

// Te same reguły co w dawnej tabeli Supabase:
// kills + breached = 396 (wszyscy wrogowie gry), HP 1–100, czas 3 min – 2 h.
const TOTAL_ENEMIES = 396;
const LIMITS = { kills: TOTAL_ENEMIES, breached: TOTAL_ENEMIES, hp: 100, time_s: 7200 };
const MIN_HP = 1;
const MIN_TIME_S = 180;
const RATE_WINDOW_MIN = 10;         // okno limitu zapisów
const RATE_MAX = 5;                 // maks. zapisów z jednego IP w oknie

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : (allowed[0] || '*'),
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    const json = (data, status = 200, extra = {}) =>
      new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors, ...extra } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    try {
      if (request.method === 'GET' && path === '/top') {
        const limit = clampInt(url.searchParams.get('limit'), 1, 100, 20);
        const { results } = await env.DB
          .prepare(`SELECT ${FIELDS} FROM ranking ORDER BY ${ORDER} LIMIT ?`)
          .bind(limit).all();
        return json(results, 200, { 'Cache-Control': 'public, max-age=15' });
      }

      if (request.method === 'GET' && path === '/place') {
        const k = clampInt(url.searchParams.get('kills'), 0, LIMITS.kills, 0);
        const h = clampInt(url.searchParams.get('hp'), 0, LIMITS.hp, 0);
        const t = clampInt(url.searchParams.get('time_s'), 0, LIMITS.time_s, 0);
        const row = await env.DB.prepare(
          `SELECT COUNT(*) AS better FROM ranking
           WHERE kills > ?1 OR (kills = ?1 AND hp > ?2) OR (kills = ?1 AND hp = ?2 AND time_s < ?3)`
        ).bind(k, h, t).first();
        return json({ place: (row ? row.better : 0) + 1 });
      }

      if (request.method === 'POST' && path === '/submit') {
        if (allowed.length && !allowed.includes(origin)) return json({ message: 'Niedozwolone źródło' }, 403);

        let body;
        try { body = await request.json(); } catch { return json({ message: 'Błędne dane' }, 400); }

        const name = String(body.name ?? '').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
        if (!name) return json({ message: 'Brak imienia' }, 400);

        const entry = {};
        for (const f of ['kills', 'breached', 'hp', 'time_s']) {
          const v = Number(body[f]);
          if (!Number.isInteger(v) || v < 0 || v > LIMITS[f]) return json({ message: `Błędna wartość: ${f}` }, 400);
          entry[f] = v;
        }
        if (entry.time_s < MIN_TIME_S || entry.hp < MIN_HP || entry.kills + entry.breached !== TOTAL_ENEMIES) {
          return json({ message: 'Nieprawdopodobny wynik' }, 400);
        }

        const ipHash = await sha256((request.headers.get('CF-Connecting-IP') || 'unknown') + '|carroburg');
        const recent = await env.DB.prepare(
          `SELECT COUNT(*) AS n FROM ranking
           WHERE ip_hash = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now', ?)`
        ).bind(ipHash, `-${RATE_WINDOW_MIN} minutes`).first();
        if (recent && recent.n >= RATE_MAX) return json({ message: 'Za dużo wpisów — spróbuj za chwilę' }, 429);

        const row = await env.DB.prepare(
          `INSERT INTO ranking (name, kills, breached, hp, time_s, ip_hash)
           VALUES (?, ?, ?, ?, ?, ?) RETURNING ${FIELDS}`
        ).bind(name, entry.kills, entry.breached, entry.hp, entry.time_s, ipHash).first();
        return json(row, 201);
      }

      if (path === '/') return json({ ok: true, service: 'carroburg-ranking' });
      return json({ message: 'Nie znaleziono' }, 404);
    } catch (err) {
      return json({ message: 'Błąd serwera' }, 500);
    }
  },
};

function clampInt(v, min, max, dflt) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

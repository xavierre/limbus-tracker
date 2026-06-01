/* ── HELPERS ────────────────────────────────────────────────────────────────
   Small utility functions shared across render.js and modals.js.
   ─────────────────────────────────────────────────────────────────────── */

const today  = ()      => new Date().toISOString().slice(0, 10);
const fmt    = n       => Number(Math.round(n || 0)).toLocaleString('nl-NL');
const ini    = n       => (n || '?').slice(0, 2).toUpperCase();
const mname  = id      => { const m = S.members.find(m => m.id === id); return m ? m.name : '?'; };
const cdot   = c       => `<span class="chip-dot" style="background:${CHIP_COLORS[c] || '#888'}"></span>`;
const cpill  = (c, qty)=> `<span class="chip-pill">${cdot(c)}${c}${qty ? ` ×${qty}` : ''}</span>`;
const gilTag = n       => `<span class="gil">${fmt(n)} gil</span>`;
const avatar = name    => `<div class="avatar">${ini(name)}</div>`;
const prow   = (name, id) => `<div class="prow">${avatar(name)}<span>${mname(id)}</span></div>`;

// Sanitise a string for use inside an onclick attribute (escapes single quotes)
const esc = s => (s || '').replace(/'/g, "\\'");

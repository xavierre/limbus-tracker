/* ── RENDER ─────────────────────────────────────────────────────────────────
   One function per section. Called by showTab() and after every save().
   ─────────────────────────────────────────────────────────────────────── */

function showTab(tab, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
  document.getElementById('sec-' + tab).classList.add('active');
  if (btn) btn.classList.add('active');
  render();
}

function render() {
  const active = document.querySelector('.section.active');
  if (!active) return;
  const id = active.id.replace('sec-', '');
  if      (id === 'chips') rChips();
  else if (id === 'runs')  rRuns();
  else if (id === 'coins') rCoins();
}

/* ── SECTION 1: CHIP STATUS ─────────────────────────────────────────────── */
let chipView = 'all'; // 'all' | 'omega' | 'ultima'

function setChipView(v) {
  chipView = v;
  rChips();
}

function rChips() {
  const el = document.getElementById('sec-chips');

  const omegaOk  = OMEGA_CHIPS.every(c  => (S.chips[c]?.stock || 0) >= 1);
  const ultimaOk = ULTIMA_CHIPS.every(c => (S.chips[c]?.stock || 0) >= 1);

  // ── Pill sub-tabs ──
  let h = `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:1.25rem">
    <div class="pill-group">
      <button class="pill ${chipView === 'all'   ? 'active-all'   : ''}" onclick="setChipView('all')">All</button>
      <button class="pill ${chipView === 'omega'  ? 'active-omega' : ''}" onclick="setChipView('omega')">Proto-Omega</button>
      <button class="pill ${chipView === 'ultima' ? 'active-ultima': ''}" onclick="setChipView('ultima')">Proto-Ultima</button>
    </div>
    <button class="btn sm" onclick="openModal('chipAdd')"><i class="ti ti-plus"></i> Add Chips</button>
  </div>`;

  // ── Boss panels ──
  function bossPanel(boss) {
    const isOmega   = boss === 'omega';
    const chips     = isOmega ? OMEGA_CHIPS : ULTIMA_CHIPS;
    const ok        = chips.every(c => (S.chips[c]?.stock || 0) >= 1);
    const name      = isOmega ? 'Proto-Omega' : 'Proto-Ultima';
    const loc       = isOmega ? 'Central Apollyon · trade 4 chips to the Swirling Vortex' : 'Central Temenos 4th Floor · trade 3 chips to the Matter Diffusion Module';
    const icon      = isOmega ? 'ti-robot' : 'ti-sparkles';
    return `<div class="boss-panel ${boss}">
      <div class="boss-panel-hdr">
        <div>
          <div class="boss-name ${boss}"><i class="ti ${icon}"></i> ${name}
            <span class="badge ${ok ? 'b-ok' : 'b-no'}">${ok ? 'Ready to enter' : 'Missing chips'}</span>
          </div>
          <div class="boss-loc">${loc}</div>
        </div>
      </div>
      <div class="boss-panel-body">
        <div class="chip-req">${chips.map(c => {
          const stk = S.chips[c]?.stock || 0;
          const cok = stk >= 1;
          return `${cpill(c)}<span class="badge ${cok ? 'b-ok' : 'b-no'}" style="margin-right:6px">${cok ? '✓ ' + stk : '✗ 0'}</span>`;
        }).join('')}</div>
      </div>
    </div>`;
  }

  if (chipView === 'all') {
    h += `<div class="grid2">${bossPanel('omega')}${bossPanel('ultima')}</div>`;
  } else {
    h += bossPanel(chipView);
  }

  // ── Inventory table (filtered by active pill tab) ──
  const visibleChips = chipView === 'omega'  ? OMEGA_CHIPS
                     : chipView === 'ultima' ? ULTIMA_CHIPS
                     : Object.keys(CHIP_COLORS);

  h += `<div class="sec-hdr"><h2>Chip Inventory</h2></div>
  <div class="tw"><table>
    <thead><tr><th>Chip</th><th>Stock</th><th>Last added</th><th>Source</th><th>Cost</th></tr></thead>
    <tbody>${visibleChips.map(c => {
      const d    = S.chips[c] || { stock: 0, log: [] };
      const last = d.log.length ? d.log[d.log.length - 1] : null;
      return `<tr>
        <td>${cpill(c)}</td>
        <td><span class="badge ${d.stock > 0 ? 'b-ok' : 'b-neu'}">${d.stock}</span></td>
        <td class="dim small">${last ? last.date : '—'}</td>
        <td>${last ? `<span class="badge ${last.source === 'bought' ? 'b-blue' : 'b-neu'}">${last.source}</span>` : '—'}</td>
        <td>${last && last.cost ? gilTag(last.cost) : '—'}</td>
      </tr>`;
    }).join('')}</tbody>
  </table></div>`;

  // ── Member holdings ──
  const holders = S.members.filter(m =>
    Object.keys(CHIP_COLORS).some(c => (S.chips[c]?.holders || {})[m.id] > 0)
  );
  h += `<div class="sec-hdr">
    <h2>Member Holdings</h2>
    <button class="btn sm" onclick="openModal('memberChip')"><i class="ti ti-edit"></i> Edit</button>
  </div>`;
  h += holders.length
    ? `<div class="tw"><table>
        <thead><tr><th>Member</th><th>Chips held</th></tr></thead>
        <tbody>${holders.map(m => `<tr>
          <td><div class="prow">${avatar(m.name)}<span>${m.name}</span></div></td>
          <td>${Object.keys(CHIP_COLORS)
            .filter(c => (S.chips[c]?.holders || {})[m.id] > 0)
            .map(c => cpill(c, (S.chips[c].holders || {})[m.id])).join('')}</td>
        </tr>`).join('')}</tbody>
       </table></div>`
    : `<p class="dim small mb">All chips held in LS bank.</p>`;

  // Acquisition log
  const allLogs = [];
  Object.keys(CHIP_COLORS).forEach(c => {
    (S.chips[c]?.log || []).forEach(l => allLogs.push({ ...l, chip: c }));
  });
  allLogs.sort((a, b) => b.date.localeCompare(a.date));

  h += `<div class="sec-hdr"><h2>Acquisition Log</h2></div>`;
  h += allLogs.length
    ? `<div class="tw"><table>
        <thead><tr><th>Date</th><th>Chip</th><th>Qty</th><th>Source</th><th>Cost</th><th>Holder</th></tr></thead>
        <tbody>${allLogs.slice(0, 30).map(l => `<tr>
          <td class="dim">${l.date}</td>
          <td>${cpill(l.chip)}</td>
          <td>${l.qty}</td>
          <td><span class="badge ${l.source === 'bought' ? 'b-blue' : 'b-neu'}">${l.source}</span></td>
          <td>${l.cost ? gilTag(l.cost) : '—'}</td>
          <td class="dim small">${l.memberId ? mname(l.memberId) : 'LS bank'}</td>
        </tr>`).join('')}</tbody>
       </table></div>`
    : `<p class="dim small">No acquisitions logged.</p>`;

  el.innerHTML = h;
}

/* ── SECTION 2: RUNS & SALES ────────────────────────────────────────────── */
function rRuns() {
  const el       = document.getElementById('sec-runs');
  const active   = S.events.filter(e => !e.archived);
  const archived = S.events.filter(e =>  e.archived);

  if (!S.events.length) {
    el.innerHTML = `<div class="empty"><i class="ti ti-calendar-off"></i>No events yet. Create one to begin.</div>`;
    return;
  }
  let h = '';

  // Active events
  if (active.length) {
    h += `<div class="sec-hdr"><h2>Active Events</h2></div>`;
    active.forEach(ev => {
      const cls  = ev.runs.some(r => r.boss === 'Omega') ? 'has-omega'
                 : ev.runs.some(r => r.boss === 'Ultima') ? 'has-ultima' : '';
      const rev  = evRevenue(ev);
      const soap = evSoap(ev);
      const net  = rev - soap;

      h += `<div class="run-event ${cls}">
        <div class="run-hdr">
          <div class="run-hdr-title"><span class="crystal-accent"></span>${ev.date}${ev.note ? ` — ${ev.note}` : ''}</div>
          <div class="run-hdr-actions">
            ${rev  ? `<span class="small">${gilTag(rev)}</span>` : ''}
            ${net !== 0 ? `<span class="${net > 0 ? 'profit-pos' : 'profit-neg'} small">${net > 0 ? '+' : ''}${fmt(net)} gil</span>` : ''}
            <button class="btn sm" onclick="openModal('addRun', ${ev.id})"><i class="ti ti-plus"></i> Run</button>
            <button class="btn sm" onclick="archiveEvent(${ev.id})"><i class="ti ti-archive"></i> Archive</button>
          </div>
        </div>`;

      if (!ev.runs.length) {
        h += `<p class="dim small">No runs added yet.</p>`;
      }

      ev.runs.forEach((r, ri) => {
        const pieces   = r.boss === 'Omega' ? HOMAM : NASHIRA;
        const att      = r.attendees || [];
        const soapCost = att.length * SOAP_COST;
        const runRev   = (r.drops || []).filter(d => d.archived).reduce((a, d) => a + (d.price || 0), 0);

        h += `<div class="run-block">
          <div class="run-block-hdr">
            <span class="badge ${r.boss === 'Omega' ? 'b-blue' : 'b-purple'} boss-badge">${r.boss === 'Omega' ? '⚙ Proto-Omega' : '✦ Proto-Ultima'}</span>
            <span class="dim small">${att.length} members · ${gilTag(soapCost)} soaps</span>
            ${r.coins_dropped ? `<span class="coin-weight"><i class="ti ti-coin"></i>${r.coins_dropped} coins</span>` : ''}
            ${runRev ? `<span class="small">${gilTag(runRev)} sold</span>` : ''}
            <button class="btn xs" onclick="openModal('editRun', ${ev.id}, ${ri})"><i class="ti ti-edit"></i> Edit</button>
          </div>
          <div class="drop-list">${pieces.map(p => {
            const drop = (r.drops || []).find(d => d.part === p.part) || { ...p, buyer: '', price: 0, archived: false };
            return `<div class="drop-row">
              <span class="drop-slot">${p.slot}</span>
              <span class="drop-name">${p.armor}</span>
              ${drop.archived
                ? `<span class="sold-tag">Sold ${gilTag(drop.price)} → ${drop.buyer}</span>`
                : `<span class="dim small">${drop.buyer || 'No buyer'}</span>
                   <span class="small">${drop.price ? gilTag(drop.price) : '—'}</span>
                   <button class="btn xs" onclick="openModal('editDrop', ${ev.id}, ${ri}, '${esc(p.part)}')"><i class="ti ti-edit"></i></button>
                   ${drop.buyer && drop.price
                     ? `<button class="btn xs done-btn" onclick="archiveDrop(${ev.id}, ${ri}, '${esc(p.part)}')"><i class="ti ti-check"></i> Done</button>`
                     : ''}`
              }
            </div>`;
          }).join('')}</div>
        </div>`;
      });
      h += `</div>`;
    });

    // P/L summary
    h += `<hr class="divider-gold">
    <div class="sec-hdr"><h2>Profit / Loss</h2></div>
    <div class="tw"><table>
      <thead><tr><th>Event</th><th>Runs</th><th>Revenue</th><th>Soap cost</th><th>Net</th></tr></thead>
      <tbody>${active.map(ev => {
        const rev  = evRevenue(ev);
        const soap = evSoap(ev);
        const net  = rev - soap;
        return `<tr>
          <td class="cinzel small">${ev.date}${ev.note ? ` — ${ev.note}` : ''}</td>
          <td>${ev.runs.length}</td>
          <td>${gilTag(rev)}</td>
          <td>${gilTag(soap)}</td>
          <td><span class="${net > 0 ? 'profit-pos' : net < 0 ? 'profit-neg' : ''}">${net > 0 ? '+' : ''}${fmt(net)} gil</span></td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>`;
  }

  // Archived events
  if (archived.length) {
    h += `<hr class="divider">
    <div class="sec-hdr">
      <h2>Archived Events</h2>
      <span class="dim small">${archived.length} events</span>
    </div>
    <div class="tw"><table>
      <thead><tr><th>Date</th><th>Runs</th><th>Revenue</th><th>Net P/L</th></tr></thead>
      <tbody>${archived.map(ev => {
        const rev  = evRevenue(ev);
        const soap = evSoap(ev);
        const net  = rev - soap;
        return `<tr>
          <td class="cinzel small">${ev.date}</td>
          <td>${ev.runs.length}</td>
          <td>${gilTag(rev)}</td>
          <td><span class="${net > 0 ? 'profit-pos' : net < 0 ? 'profit-neg' : ''}">${net > 0 ? '+' : ''}${fmt(net)} gil</span></td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>`;
  }

  el.innerHTML = h;
}

// Revenue / soap helpers used in rRuns and rCoins
function evRevenue(ev) {
  return ev.runs.reduce((a, r) =>
    a + (r.drops || []).filter(d => d.archived).reduce((b, d) => b + (d.price || 0), 0), 0);
}
function evSoap(ev) {
  return ev.runs.reduce((a, r) => a + (r.attendees || []).length * SOAP_COST, 0);
}

/* ── SECTION 3: COIN DISTRIBUTION ──────────────────────────────────────── */
function rCoins() {
  const el         = document.getElementById('sec-coins');
  const withCoins  = S.events.filter(e => e.runs.some(r => (r.coins_dropped || 0) > 0));

  let h = `<div class="sec-hdr"><h2>Distribute Coins</h2></div>
  <p class="dim small mb-lg">
    Weighted by soaps used per event. Two-run members get weight 2, one-run members weight 1.
    Leftover coins go to a random member.
  </p>`;

  if (!withCoins.length) {
    h += `<div class="empty-card">No coin drops logged yet.</div>`;
  } else {
    withCoins.forEach(ev => {
      ev.runs.forEach((r, ri) => {
        if (!(r.coins_dropped > 0)) return;
        const att      = r.attendees || [];
        if (!att.length) return;
        const totalW   = att.reduce((a, m) => a + (m.soaps || 1), 0);
        const perW     = r.coins_dropped / totalW;
        const alloc    = att.map(m => ({
          memberId: m.memberId,
          name    : mname(m.memberId),
          w       : m.soaps || 1,
          coins   : Math.floor(perW * (m.soaps || 1)),
        }));
        const dist     = alloc.reduce((a, x) => a + x.coins, 0);
        const leftover = r.coins_dropped - dist;

        h += `<div class="card glow-gold mb">
          <div class="coin-card-hdr">
            <span class="crystal-accent"></span>
            <span class="cinzel small">${ev.date}</span>
            <span class="badge ${r.boss === 'Omega' ? 'b-blue' : 'b-purple'}">${r.boss}</span>
            <span class="coin-weight"><i class="ti ti-coin"></i>${r.coins_dropped} coins total</span>
          </div>
          <div class="tw mb-sm"><table>
            <thead><tr><th>Member</th><th>Weight</th><th>Coins</th></tr></thead>
            <tbody>${alloc.map(a => `<tr>
              <td><div class="prow">${avatar(a.name)}<span>${a.name}</span></div></td>
              <td><span class="coin-weight">${a.w}×</span></td>
              <td class="gold-val">${a.coins}</td>
            </tr>`).join('')}</tbody>
          </table></div>
          ${leftover ? `<p class="dim small mb-sm"><i class="ti ti-dice"></i> ${leftover} leftover → random member</p>` : ''}
          ${r.coins_distributed
            ? `<span class="badge b-ok small">Distributed</span>`
            : `<button class="btn sm gold" onclick="openModal('distCoins', ${ev.id}, ${ri})"><i class="ti ti-check"></i> Apply &amp; Log</button>`}
        </div>`;
      });
    });
  }

  // Distribution log
  h += `<hr class="divider">
  <div class="sec-hdr"><h2>Distribution Log</h2></div>`;
  h += S.coinLog.length
    ? `<div class="tw"><table>
        <thead><tr><th>Date</th><th>Run</th><th>Distributions</th><th>Leftover</th></tr></thead>
        <tbody>${[...S.coinLog].reverse().map(l => `<tr>
          <td class="dim">${l.date}</td>
          <td>
            <span class="badge ${l.boss === 'Omega' ? 'b-blue' : 'b-purple'} cinzel">${l.boss}</span>
            <span class="dim small"> ${l.eventDate}</span>
          </td>
          <td class="small">${(l.distributions || []).map(d =>
            `${mname(d.memberId)}: <span class="gil">${d.amount}</span>`).join(' · ')}</td>
          <td class="dim small">${l.leftoverMemberId ? `${mname(l.leftoverMemberId)} (+1)` : '—'}</td>
        </tr>`).join('')}</tbody>
       </table></div>`
    : `<p class="dim small">No distributions logged yet.</p>`;

  el.innerHTML = h;
}

/* ── MODALS ──────────────────────────────────────────────────────────────────
   Every modal: its HTML builder + the function wired to its confirm button.
   ─────────────────────────────────────────────────────────────────────── */

function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

function modal(inner) {
  document.getElementById('modal-root').innerHTML =
    `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()">${inner}</div>`;
}

function openModal(type, ...args) {
  const map = {
    event      : () => mEvent(),
    member     : () => mMember(),
    chipAdd    : () => mChipAdd(),
    memberChip : () => mMemberChip(),
    addRun     : () => mAddRun(args[0]),
    editRun    : () => mEditRun(args[0], args[1]),
    editDrop   : () => mEditDrop(args[0], args[1], args[2]),
    distCoins  : () => mDistCoins(args[0], args[1]),
  };
  if (map[type]) modal(map[type]());
}

/* ── Attendee row helper (reused in addRun / editRun) ─────────────────────── */
function attendeeRows(existingAttendees = []) {
  return S.members.map(m => {
    const existing = existingAttendees.find(a => a.memberId === m.id);
    return `<div class="attendee-row">
      <input type="checkbox" id="att-${m.id}" value="${m.id}" ${existing ? 'checked' : ''}>
      <label for="att-${m.id}">${m.name}</label>
      <select id="soap-${m.id}">
        <option value="1" ${existing && existing.soaps === 1 ? 'selected' : ''}>1 soap</option>
        <option value="2" ${existing && existing.soaps === 2 ? 'selected' : ''}>2 soaps</option>
      </select>
    </div>`;
  }).join('');
}

function readAttendees() {
  return S.members
    .filter(m => { const cb = document.getElementById('att-' + m.id); return cb && cb.checked; })
    .map(m => ({ memberId: m.id, soaps: parseInt(document.getElementById('soap-' + m.id).value) || 1 }));
}

/* ── New Event ────────────────────────────────────────────────────────────── */
function mEvent() {
  return `<div class="modal">
    <h2><i class="ti ti-calendar-plus"></i> New Event</h2>
    <div class="fr"><label>Date</label><input type="date" id="ev-date" value="${today()}"></div>
    <div class="fr"><label>Note (optional)</label><input type="text" id="ev-note" placeholder="e.g. Week 12"></div>
    <div class="fa">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn gold" onclick="saveEvent()">Create Event</button>
    </div>
  </div>`;
}
function saveEvent() {
  S.events.push({
    id      : S.nextEid++,
    date    : document.getElementById('ev-date').value,
    note    : document.getElementById('ev-note').value,
    runs    : [],
    archived: false,
  });
  save(); closeModal(); render();
}

/* ── Add Member ───────────────────────────────────────────────────────────── */
function mMember() {
  return `<div class="modal">
    <h2><i class="ti ti-user-plus"></i> Add Member</h2>
    <div class="fr"><label>Character Name</label><input type="text" id="m-name" placeholder="e.g. Kestrel"></div>
    <div class="fa">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn gold" onclick="saveMember()">Add</button>
    </div>
  </div>`;
}
function saveMember() {
  const name = document.getElementById('m-name').value.trim();
  if (!name) return;
  S.members.push({ id: S.nextMid++, name });
  save(); closeModal(); render();
}

/* ── Add Chips ────────────────────────────────────────────────────────────── */
function mChipAdd() {
  const chipOptions   = Object.keys(CHIP_COLORS).map(c => `<option value="${c}">${c}</option>`).join('');
  const memberOptions = S.members.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
  return `<div class="modal">
    <h2><i class="ti ti-database"></i> Add Chips</h2>
    <div class="fr"><label>Date</label><input type="date" id="ca-date" value="${today()}"></div>
    <div class="fr"><label>Chip</label><select id="ca-chip">${chipOptions}</select></div>
    <div class="fr"><label>Quantity</label><input type="number" id="ca-qty" min="1" value="1"></div>
    <div class="fr"><label>Source</label>
      <select id="ca-src">
        <option value="won">Won (zone run)</option>
        <option value="bought">Bought</option>
      </select>
    </div>
    <div class="fr"><label>Total cost in gil (if bought)</label>
      <input type="number" id="ca-cost" min="0" value="0" placeholder="e.g. 75000">
    </div>
    <div class="fr"><label>Held by</label>
      <select id="ca-member"><option value="">LS bank</option>${memberOptions}</select>
    </div>
    <div class="fa">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn gold" onclick="saveChipAdd()">Add Chips</button>
    </div>
  </div>`;
}
function saveChipAdd() {
  const chip = document.getElementById('ca-chip').value;
  const qty  = parseInt(document.getElementById('ca-qty').value) || 1;
  const src  = document.getElementById('ca-src').value;
  const cost = parseInt(document.getElementById('ca-cost').value) || 0;
  const mid  = document.getElementById('ca-member').value;
  const date = document.getElementById('ca-date').value;

  if (!S.chips[chip]) S.chips[chip] = { stock: 0, log: [], holders: {} };
  S.chips[chip].stock += qty;
  S.chips[chip].log.push({ date, qty, source: src, cost: src === 'bought' ? cost : 0, memberId: mid ? parseInt(mid) : null });
  if (mid) {
    if (!S.chips[chip].holders) S.chips[chip].holders = {};
    S.chips[chip].holders[parseInt(mid)] = (S.chips[chip].holders[parseInt(mid)] || 0) + qty;
  }
  save(); closeModal(); render();
}

/* ── Edit Member Chip Holdings ────────────────────────────────────────────── */
function mMemberChip() {
  const memberOptions = S.members.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
  const chipOptions   = Object.keys(CHIP_COLORS).map(c => `<option value="${c}">${c}</option>`).join('');
  return `<div class="modal">
    <h2><i class="ti ti-edit"></i> Member Chip Holdings</h2>
    <div class="fr"><label>Member</label><select id="mch-member">${memberOptions}</select></div>
    <div class="fr"><label>Chip</label><select id="mch-chip">${chipOptions}</select></div>
    <div class="fr"><label>Quantity held</label><input type="number" id="mch-qty" min="0" value="1"></div>
    <div class="fa">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn gold" onclick="saveMemberChip()">Save</button>
    </div>
  </div>`;
}
function saveMemberChip() {
  const mid  = parseInt(document.getElementById('mch-member').value);
  const chip = document.getElementById('mch-chip').value;
  const qty  = parseInt(document.getElementById('mch-qty').value) || 0;
  if (!S.chips[chip]) S.chips[chip] = { stock: 0, log: [], holders: {} };
  if (!S.chips[chip].holders) S.chips[chip].holders = {};
  S.chips[chip].holders[mid] = qty;
  save(); closeModal(); render();
}

/* ── Add Run ──────────────────────────────────────────────────────────────── */
function mAddRun(evId) {
  const ev = S.events.find(e => e.id === evId);
  if (!ev) return '';
  return `<div class="modal">
    <h2><i class="ti ti-shield-bolt"></i> Add Run — ${ev.date}</h2>
    <div class="fr"><label>Boss</label>
      <select id="run-boss">
        <option value="Omega">Proto-Omega (Central Apollyon)</option>
        <option value="Ultima">Proto-Ultima (Central Temenos 4th)</option>
      </select>
    </div>
    <div class="fr"><label>Attendees &amp; Soaps</label>${attendeeRows()}</div>
    <div class="fr"><label>Ancient Beastcoins Dropped</label>
      <input type="number" id="run-coins" min="0" value="0">
    </div>
    <div class="fa">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn gold" onclick="saveRun(${evId})">Add Run</button>
    </div>
  </div>`;
}
function saveRun(evId) {
  const ev   = S.events.find(e => e.id === evId); if (!ev) return;
  const boss = document.getElementById('run-boss').value;
  const coins= parseInt(document.getElementById('run-coins').value) || 0;
  const att  = readAttendees();

  // Deduct chips from stock
  const chips = boss === 'Omega' ? OMEGA_CHIPS : ULTIMA_CHIPS;
  chips.forEach(c => { if (S.chips[c]) S.chips[c].stock = Math.max(0, (S.chips[c].stock || 0) - 1); });

  const pieces = boss === 'Omega' ? HOMAM : NASHIRA;
  ev.runs.push({
    boss,
    attendees    : att,
    coins_dropped: coins,
    chips_used   : chips,
    drops        : pieces.map(p => ({ ...p, buyer: '', price: 0, archived: false })),
  });
  save(); closeModal(); render();
}

/* ── Edit Run ─────────────────────────────────────────────────────────────── */
function mEditRun(evId, ri) {
  const ev = S.events.find(e => e.id === evId); if (!ev) return '';
  const r  = ev.runs[ri]; if (!r) return '';
  return `<div class="modal">
    <h2><i class="ti ti-edit"></i> Edit Run — ${r.boss}</h2>
    <div class="fr"><label>Attendees &amp; Soaps</label>${attendeeRows(r.attendees)}</div>
    <div class="fr"><label>Ancient Beastcoins Dropped</label>
      <input type="number" id="run-coins" min="0" value="${r.coins_dropped || 0}">
    </div>
    <div class="fa">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn gold" onclick="updateRun(${evId}, ${ri})">Save</button>
    </div>
  </div>`;
}
function updateRun(evId, ri) {
  const ev = S.events.find(e => e.id === evId); if (!ev) return;
  const r  = ev.runs[ri]; if (!r) return;
  r.coins_dropped = parseInt(document.getElementById('run-coins').value) || 0;
  r.attendees     = readAttendees();
  save(); closeModal(); render();
}

/* ── Edit Drop ────────────────────────────────────────────────────────────── */
function mEditDrop(evId, ri, part) {
  const ev   = S.events.find(e => e.id === evId); if (!ev) return '';
  const r    = ev.runs[ri]; if (!r) return '';
  const drop = (r.drops || []).find(d => d.part === part) || {};
  return `<div class="modal">
    <h2><i class="ti ti-backpack"></i> ${drop.armor || part}</h2>
    <p class="dim small mb">${drop.slot || ''}</p>
    <div class="fr"><label>Buyer</label>
      <input type="text" id="dr-buyer" value="${drop.buyer || ''}" placeholder="Player name or LS">
    </div>
    <div class="fr"><label>Sale Price (gil)</label>
      <input type="number" id="dr-price" min="0" value="${drop.price || 0}" placeholder="e.g. 3000000">
    </div>
    <div class="fa">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn gold" onclick="saveDrop(${evId}, ${ri}, '${esc(part)}')">Save</button>
    </div>
  </div>`;
}
function saveDrop(evId, ri, part) {
  const ev   = S.events.find(e => e.id === evId); if (!ev) return;
  const r    = ev.runs[ri]; if (!r) return;
  const drop = (r.drops || []).find(d => d.part === part);
  if (drop) {
    drop.buyer = document.getElementById('dr-buyer').value;
    drop.price = parseInt(document.getElementById('dr-price').value) || 0;
  }
  save(); closeModal(); render();
}

/* ── Archive Drop (mark as sold) ─────────────────────────────────────────── */
function archiveDrop(evId, ri, part) {
  const ev   = S.events.find(e => e.id === evId); if (!ev) return;
  const r    = ev.runs[ri]; if (!r) return;
  const drop = (r.drops || []).find(d => d.part === part);
  if (drop) drop.archived = true;
  save(); render();
}

/* ── Archive Event ────────────────────────────────────────────────────────── */
function archiveEvent(evId) {
  const ev = S.events.find(e => e.id === evId); if (!ev) return;
  ev.archived = true;
  save(); render();
}

/* ── Distribute Coins ─────────────────────────────────────────────────────── */
function mDistCoins(evId, ri) {
  const ev = S.events.find(e => e.id === evId); if (!ev) return '';
  const r  = ev.runs[ri]; if (!r) return '';
  const att      = r.attendees || [];
  const totalW   = att.reduce((a, m) => a + (m.soaps || 1), 0);
  const perW     = r.coins_dropped / totalW;
  const alloc    = att.map(m => ({
    memberId: m.memberId,
    name    : mname(m.memberId),
    w       : m.soaps || 1,
    coins   : Math.floor(perW * (m.soaps || 1)),
  }));
  const dist       = alloc.reduce((a, x) => a + x.coins, 0);
  const leftover   = r.coins_dropped - dist;
  const leftoverMid= leftover > 0 ? (att[Math.floor(Math.random() * att.length)]?.memberId || null) : null;

  return `<div class="modal">
    <h2><i class="ti ti-coin"></i> Confirm Distribution</h2>
    <p class="dim small mb">${ev.date} · ${r.boss} · ${r.coins_dropped} Ancient Beastcoins</p>
    <div class="tw mb"><table>
      <thead><tr><th>Member</th><th>Weight</th><th>Coins</th></tr></thead>
      <tbody>${alloc.map(a => `<tr>
        <td><div class="prow">${avatar(a.name)}<span>${a.name}</span></div></td>
        <td><span class="coin-weight">${a.w}×</span></td>
        <td class="gold-val">${a.coins}</td>
      </tr>`).join('')}</tbody>
    </table></div>
    ${leftover
      ? `<p class="small mb"><i class="ti ti-dice"></i> <strong>${leftover}</strong> leftover → <strong>${mname(leftoverMid)}</strong> (random)</p>`
      : ''}
    <div class="fa">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn gold" onclick="applyDist(${evId}, ${ri}, ${leftoverMid})">Confirm &amp; Log</button>
    </div>
  </div>`;
}
function applyDist(evId, ri, leftoverMid) {
  const ev = S.events.find(e => e.id === evId); if (!ev) return;
  const r  = ev.runs[ri]; if (!r) return;
  const att    = r.attendees || [];
  const totalW = att.reduce((a, m) => a + (m.soaps || 1), 0);
  const perW   = r.coins_dropped / totalW;
  S.coinLog.push({
    date            : today(),
    eventDate       : ev.date,
    boss            : r.boss,
    distributions   : att.map(m => ({ memberId: m.memberId, amount: Math.floor(perW * (m.soaps || 1)) })),
    leftoverMemberId: leftoverMid || null,
  });
  r.coins_distributed = true;
  save(); closeModal(); render();
}

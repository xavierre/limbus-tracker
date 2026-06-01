/* ── STATE & PERSISTENCE ────────────────────────────────────────────────────
   Supabase credentials, state object, load/save logic, and seed data.
   Replace SUPABASE_URL and SUPABASE_ANON with your project values.
   ─────────────────────────────────────────────────────────────────────── */

const SUPABASE_URL  = 'https://cssmanrftlbdnrnrklbz.supabase.co';
const SUPABASE_ANON = 'sb_publishable_PVCtM0sdySR8pIKv0WfzKw_2whezRcB';

// ── Global state ────────────────────────────────────────────────────────────
let S = {
  members : [],
  chips   : {},   // { chipName: { stock, log: [], holders: {} } }
  events  : [],   // [ { id, date, note, runs: [], archived } ]
  coinLog : [],   // [ { date, eventDate, boss, distributions, leftoverMemberId } ]
  nextEid : 1,
  nextMid : 1,
};

let db        = null;
let saveTimer = null;

// ── Supabase init ────────────────────────────────────────────────────────────
function initDB() {
  if (SUPABASE_URL === 'YOUR_SUPABASE_URL') {
    setSaveStatus('warn', 'No DB configured');
    return;
  }
  try {
    db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
    setSaveStatus('saved', 'Connected');
  } catch (e) {
    setSaveStatus('error', 'DB error');
  }
}

function setSaveStatus(type, label) {
  const dot = document.getElementById('save-dot');
  const lbl = document.getElementById('save-label');
  if (dot) dot.className = 'save-dot ' + type;
  if (lbl) lbl.textContent = label;
}

// ── Load from Supabase ───────────────────────────────────────────────────────
async function loadFromDB() {
  if (!db) { seed(); render(); return; }
  setSaveStatus('saving', 'Loading…');
  try {
    const { data, error } = await db
      .from('limbus_state')
      .select('data')
      .eq('id', 'main')
      .single();
    if (error) throw error;
    if (data && data.data && Object.keys(data.data).length) {
      Object.assign(S, data.data);
    } else {
      seed();
      await saveToDB();
    }
    setSaveStatus('saved', 'Saved');
  } catch (e) {
    setSaveStatus('error', 'Load failed');
    seed();
  }
  render();
}

// ── Save to Supabase (debounced 600ms) ───────────────────────────────────────
async function saveToDB() {
  if (!db) return;
  setSaveStatus('saving', 'Saving…');
  try {
    const { error } = await db
      .from('limbus_state')
      .upsert({ id: 'main', data: S, updated_at: new Date().toISOString() });
    if (error) throw error;
    setSaveStatus('saved', 'Saved');
  } catch (e) {
    setSaveStatus('error', 'Save failed');
  }
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveToDB(), 600);
}

// ── Seed data (first-time only) ──────────────────────────────────────────────
function seed() {
  if (S.members.length) return;
}

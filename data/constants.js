/* ── LIMBUS CONSTANTS ───────────────────────────────────────────────────────
   All static game data lives here. Update this file when game data changes.
   ─────────────────────────────────────────────────────────────────────── */

const SOAP_COST = 50000; // Cosmo-Cleanse cost per person per run (gil)

const CHIP_COLORS = {
  'Magenta Chip' : '#d44fa0',
  'Charcoal Chip': '#7878b8',
  'Smoky Chip'   : '#909090',
  'Smalt Chip'   : '#3a6ea8',
  'Emerald Chip' : '#2ea87a',
  'Ivory Chip'   : '#c8b86a',
  'Scarlet Chip' : '#d44040',
  'Orchid Chip'  : '#9b6abf',
  'Cerulean Chip': '#4090c8',
  'Silver Chip'  : '#a0a8b8',
  'Metal Chip'   : '#788090',
};

// Chips required to enter each boss fight
const OMEGA_CHIPS  = ['Magenta Chip', 'Charcoal Chip', 'Smoky Chip', 'Smalt Chip'];
const ULTIMA_CHIPS = ['Orchid Chip', 'Cerulean Chip', 'Silver Chip'];

// Homam armor — drops from Proto-Omega (Central Apollyon)
const HOMAM = [
  { part: "Omega's Eye",      armor: 'Homam Zucchetto',  slot: 'Head'  },
  { part: "Omega's Heart",    armor: 'Homam Corazza',    slot: 'Body'  },
  { part: "Omega's Foreleg",  armor: 'Homam Manopolas',  slot: 'Hands' },
  { part: "Omega's Hind Leg", armor: 'Homam Cosciales',  slot: 'Legs'  },
  { part: "Omega's Tail",     armor: 'Homam Gambieras',  slot: 'Feet'  },
];

// Nashira attire — drops from Proto-Ultima (Central Temenos 4th floor)
const NASHIRA = [
  { part: "Ultima's Cerebrum", armor: 'Nashira Turban',    slot: 'Head'  },
  { part: "Ultima's Heart",    armor: 'Nashira Manteel',   slot: 'Body'  },
  { part: "Ultima's Claw",     armor: 'Nashira Gages',     slot: 'Hands' },
  { part: "Ultima's Leg",      armor: 'Nashira Seraweels', slot: 'Legs'  },
  { part: "Ultima's Tail",     armor: 'Nashira Crackows',  slot: 'Feet'  },
];

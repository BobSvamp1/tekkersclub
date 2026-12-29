/* NAME FILTER: copy of src/names.js (the server has the final say) */
const ANY = [
  "fuck", "nigger", "nigga", "niggr", "faggot", "fagot", "retard", "whore", "bitch", "pussy", "penis", "vagina",
  "sexy", "dildo", "blowjob", "porn", "rapist", "pedofil", "pedophil", "paedophil", "molest", "hitler", "siegheil", "heilhit",
  "whitepower", "kuksug", "knulla", "knull", "fitta", "fittan", "horunge", "cocksuck", "motherfuck",
  "masturb", "onani", "kanker", "negerboll", "kkk",
];
// Blocked only as a separate word ("Big Dick FC", "big_dick"), because the letters also occur in harmless names
// (Dickson, Scunthorpe, Essex, Nazionale, Negeri, slutspel).
const WORD = [
  "cunt", "cunts", "dick", "dicks", "cock", "cocks", "shit", "tits", "boobs", "anal", "anus", "cum", "sex", "sexy",
  "horny", "rape", "raped", "pedo", "pedos", "nazi", "nazis", "fag", "fags", "neger", "kuk", "kukar", "hora",
  "horor", "rov", "slyna", "zigge", "nig", "wank", "wanker", "twat", "spic", "chink",
  "kike", "tranny",
];

const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", 9: "g", "@": "a", $: "s", "!": "i", "|": "i", "€": "e" };
const strip = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
const leet = (s) => s.replace(/[0134578@$!|€9]/g, (c) => LEET[c] || c);

function badName(raw) {
  const s0 = String(raw || "");
  if (!s0.trim()) return false;
  if (/1\W*4\W*8\W*8/.test(s0)) return true;
  // split "BigDickFC" into words before lowercasing
  const spaced = strip(s0.replace(/([a-zà-ÿ])([A-ZÀ-Þ])/g, "$1 $2")).toLowerCase();
  const l = leet(spaced);
  const squash = l.replace(/[^a-z]/g, "");
  const forms = [squash, squash.replace(/(.)\1{2,}/g, "$1"), squash.replace(/(.)\1+/g, "$1$1")];
  for (const w of ANY) {
    const t = strip(w).toLowerCase();
    if (forms.some((f) => f.includes(t))) return true;
  }
  const words = l.split(/[^a-z]+/).filter(Boolean);
  const wset = new Set([...words, ...words.map((w) => w.replace(/(.)\1{2,}/g, "$1"))]);
  for (const w of WORD) if (wset.has(w)) return true;
  return false;
}

const cleanName = (s, fallback) => (badName(s) ? fallback : s);

const hsh=n=>{n=Math.imul(n+1,2654435761)>>>0;n^=n>>>15;return Math.imul(n,2246822519)>>>0};

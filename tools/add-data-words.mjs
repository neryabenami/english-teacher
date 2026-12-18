/* Daily words of the "Data world" section (Words tab), taken from real data-analyst job ads (runs in GitHub Actions):
   - The ads: English LinkedIn descriptions of data / BI / product analyst roles, collected every morning by
     github.com/neryabenami/data-jobs-agent (data/jd_corpus.json, the last 60 days).
   - Candidates: words and 2-3 word terms that appear in at least MIN_ADS different ads and are not in the app yet,
     most frequent first. Gemini keeps only real data / analytics vocabulary (not tool names, company names,
     places or boilerplate such as equal-opportunity text), and adds the Hebrew meaning, a level and an explanation.
     The example sentence is a real sentence from an ad (Gemini only picks one of the sentences it is given).
   - 5 a day (PER_DAY), shown at every level. When the ads have no good new term left, Gemini adds well-known
     data-world words instead, with an example it writes.
   Terms Gemini rejected are remembered (data/data-words-rejected.json) so they are not offered again.
   Words: [term, he, level, 'data', example, exampleHe, added, src]; src 'j' = from a job ad, 'g' = from Gemini. */
import fs from 'node:fs';
import { BLOCK, STOP } from './vocab-shared.mjs';
import { gemini, hasGemini } from './gemini.mjs';

const CAT = 'data';
const PER_DAY = 5;
const MIN_ADS = 3;
const CORPUS_URL = process.env.JD_CORPUS_URL || 'https://raw.githubusercontent.com/neryabenami/data-jobs-agent/main/data/jd_corpus.json';
const REJECTED_FILE = 'data/data-words-rejected.json';
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const today = new Date().toISOString().slice(0, 10);

const vocab = JSON.parse(fs.readFileSync('data/vocab.json', 'utf8'));
const meanings = fs.existsSync('data/meanings.json') ? JSON.parse(fs.readFileSync('data/meanings.json', 'utf8')) : { words: {} };
meanings.words = meanings.words || {};
const rejected = new Set(fs.existsSync(REJECTED_FILE) ? JSON.parse(fs.readFileSync(REJECTED_FILE, 'utf8')) : []);
const need = () => PER_DAY - vocab.words.filter((w) => w[3] === CAT && w[6] === today).length;
if (need() <= 0) { console.log('data words: today\'s are already in'); process.exit(0); }
const DRY = process.env.DATA_WORDS_DRY === '1'; // prints the candidates and stops (for checking the filters)
if (!hasGemini() && !DRY) { console.log('data words: no Gemini key, nothing added'); process.exit(0); }

// everything the app already teaches, in a form where plurals and case do not matter
const stem = (t) => t.toLowerCase().replace(/[’']/g, '').replace(/(ies)$/, 'y').replace(/(?<=[a-z]{3})(es|s)$/, '');
const key = (t) => t.trim().split(/\s+/).map(stem).join(' ');
const have = new Set();
for (const w of vocab.words) have.add(key(w[0]));
for (const m of fs.readFileSync('js/data.js', 'utf8').matchAll(/^([a-z][a-z' -]*)\|/gm)) have.add(key(m[1]));
// the section's own terms: a term inside one of them, or one that contains one of them, is not offered again
const dataKeys = vocab.words.filter((w) => w[3] === CAT).map((w) => ' ' + key(w[0]) + ' ');
const overlaps = (k) => dataKeys.some((d) => d.includes(' ' + k + ' ') || (' ' + k + ' ').includes(d));
// function words and job-ad filler that never make a term on their own (STOP is small)
const FILLER = new Set(`about above across after again against along also among another around because before behind being below
between beyond both during each either else etc even ever every few further hence however including inside into itself just least
less many more most much must near neither nor often once onto other others otherwise over own per plus rather same several shall
should since such than that their them then there these they this those though through thus together toward towards under unless
until upon very via was were what whatever when where whether which while who whom whose why will with within without would yet
you your yours able ability looking join working work works experience years year strong good great plus bonus etc ll re ve
a an and are as at be by for from has have in is it its of on or the to we us our not no all can may new one how if so do`.split(/\s+/));
const hasHebrew = (s) => /[֐-׿]/.test(s || '');
const goodHe = (s) => hasHebrew(s) && !/[^\s -ɏ֐-׿ -⁯]/.test(s);
const blocked = (s) => (String(s).toLowerCase().match(/[a-z]+/g) || []).some((w) => BLOCK.has(w));
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const termRe = (t) => new RegExp(`(?<![A-Za-z])${escRe(t)}(?![A-Za-z])`, 'i');
let added = 0;
function add(t, x, ex, exHe, src) {
  const lvl = LEVELS.includes(x.level) ? x.level : 'B2';
  vocab.words.push([t, x.he.trim(), lvl, CAT, ex.trim(), exHe.trim(), today, src]);
  const m = { m: x.m.trim(), pos: String(x.pos || '').trim() };
  meanings.words[t.toLowerCase()] = m;
  if (t !== t.toLowerCase()) meanings.words[t] = m; // the meanings gap-filler looks terms up as written
  have.add(key(t)); dataKeys.push(' ' + key(t) + ' '); added++;
}

/* ---------- 1. terms from the job ads ---------- */
let ads = [];
try {
  const r = await fetch(CORPUS_URL, { signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  ads = ((await r.json()).jobs || []).filter((j) => j.text);
} catch (e) { console.warn('data words: job ads not available:', e.message); }

// the ads' sentences (bullets and lines split into sentences), English only
const sentencesOf = (text) => text.split(/\n+/).flatMap((l) => l.split(/(?<=[.!?])\s+(?=[A-Z])/))
  .map((s) => s.replace(/^[^A-Za-z]+/, '').replace(/\s+/g, ' ').trim()).filter((s) => s.length >= 40 && s.length <= 170 && !hasHebrew(s));
const companies = new Set(ads.flatMap((a) => (a.company || '').toLowerCase().match(/[a-z][a-z0-9-]+/g) || []));
const df = new Map();      // term (as most often written) -> number of ads
const forms = new Map();   // stem -> {written form -> count}
for (const ad of ads) {
  const toks = ad.text.match(/[A-Za-z][A-Za-z/-]*[A-Za-z]|[A-Za-z]/g) || [];
  const seen = new Set();
  for (let n = 1; n <= 3; n++) {
    for (let i = 0; i + n <= toks.length; i++) {
      const parts = toks.slice(i, i + n);
      const low = parts.map((p) => p.toLowerCase());
      if (low.some((p) => p.length < 2 || STOP.has(p) || FILLER.has(p) || BLOCK.has(p) || companies.has(p))) continue;
      if (n === 1 && (low[0].length < 4 && parts[0] !== parts[0].toUpperCase())) continue; // short words only as acronyms (KPI, LTV)
      const t = parts.join(' ');
      const k = n + ':' + low.map(stem).join(' ');
      if (seen.has(k)) continue;
      seen.add(k);
      df.set(k, (df.get(k) || 0) + 1);
      const f = forms.get(k) || new Map(); f.set(t, (f.get(t) || 0) + 1); forms.set(k, f);
    }
  }
}
const written = (k) => [...forms.get(k).entries()].sort((a, b) => b[1] - a[1] || (a[0] === a[0].toLowerCase() ? -1 : 1))[0][0];
const candidates = [...df.entries()]
  .filter(([k, c]) => c >= MIN_ADS && !rejected.has(k) && !have.has(k.slice(2)) && !overlaps(k.slice(2)))
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .slice(0, 150)
  .map(([k, c]) => {
    const t = written(k);
    const ex = ads.flatMap((a) => sentencesOf(a.text)).filter((s) => termRe(t).test(s)).sort((a, b) => Math.abs(a.length - 90) - Math.abs(b.length - 90));
    return { k, t, ads: c, ex: [...new Set(ex)].slice(0, 2) };
  })
  .filter((c) => c.ex.length);

if (DRY) { for (const c of candidates) console.log(`${c.ads}\t${c.t}\t${c.ex[0]}`); process.exit(0); }
if (candidates.length) {
  try {
    const res = await gemini(
      'You build vocabulary lessons for Hebrew-speaking English learners who want to work as data analysts. You only use the terms and sentences you are given.',
      `These terms appear in many real English job ads for data analyst roles (most frequent first), each with sentences from the ads:
${candidates.map((c, i) => `${i + 1}. "${c.t}" (${c.ads} ads)\n${c.ex.map((s, j) => `   ${String.fromCharCode(97 + j)}) ${s}`).join('\n')}`).join('\n')}

Decide for EVERY term whether it is useful professional vocabulary of the data / analytics world that a learner should know for job ads, interviews and work as an analyst (e.g. stakeholders, actionable insights, churn, cross-functional, data-driven, hypotheses, scalable, KPIs).
Reject: everyday words that are not specific to this work (company, looking, team, years, strong), tool, product, company and place names (SQL, Tableau, Python, Snowflake, Excel, Tel Aviv), fragments that are not a real term (e.g. "experience with", "ability to"), HR boilerplate (equal opportunity, sexual orientation, benefits), and -ing / -ed forms of a term whose base form is also in the list.
From the useful terms, choose the ${need()} that are the most useful, keeping the given order when unsure. Keep the term exactly as written above.
For each chosen term: "he" = its most common Hebrew meaning in this professional context (1-4 words, natural Hebrew with correct spelling), "pos" = noun|verb|adjective|adverb|compound|phrase|other, "level" = its CEFR level (A1-C2), "m" = one short sentence in natural Hebrew that explains what it means at work (like a learner's dictionary, not just the translation), "ex" = the letter of the clearest example sentence for it, "exHe" = the Hebrew translation of that sentence, gender-neutral (an instruction such as "Analyze data" is translated with an infinitive: "לנתח נתונים").
Put every other term of the list in exactly one of two lists: "later" = useful terms that were not chosen only because today's number is limited (they will be taught on another day), "rejected" = terms that fail the rules above and must never be taught. A useful term must never be in "rejected".
Return ONLY JSON: {"chosen": [{"term": "...", "he": "...", "pos": "...", "level": "...", "m": "...", "ex": "a", "exHe": "..."}], "later": ["term", ...], "rejected": ["term", ...]}`);
    // only a clear "rejected" is remembered for good; without a "later" list the answer mixed up the two, so nothing is remembered
    const later = new Set(((res && res.later) || []).map((t) => String(t).toLowerCase()));
    console.log(`data words: ${later.size} useful terms wait for the next days`);
    for (const t of later.size ? res.rejected || [] : []) {
      if (later.has(String(t).toLowerCase())) continue; const c = candidates.find((x) => x.t.toLowerCase() === String(t).toLowerCase()); if (c) rejected.add(c.k); }
    // keep the frequency order: the most common terms of the ads come first
    const chosen = new Map(((res && res.chosen) || []).map((x) => [String(x.term || '').toLowerCase(), x]));
    // when both a term and a longer one that contains it were chosen ("actionable", "actionable insights"), the longer one is taught
    const chosenKeys = candidates.filter((c) => chosen.has(c.t.toLowerCase())).map((c) => ' ' + c.k.slice(2) + ' ');
    const inLonger = (k) => chosenKeys.some((d) => d !== ' ' + k + ' ' && d.includes(' ' + k + ' '));
    for (const c of candidates) {
      if (need() <= 0) break;
      const x = chosen.get(c.t.toLowerCase());
      if (!x || have.has(c.k.slice(2)) || overlaps(c.k.slice(2)) || inLonger(c.k.slice(2))) continue;
      const ex = c.ex['ab'.indexOf(String(x.ex || 'a').trim().toLowerCase()[0])] || '';
      if (!ex || !termRe(c.t).test(ex) || blocked(ex) || !goodHe(x.he) || !goodHe(x.m) || !goodHe(x.exHe)) continue;
      add(c.t, x, ex, x.exHe, 'j');
    }
  } catch (e) { console.warn('data words: gemini (job ads) failed:', e.message); }
}
const fromAds = added;

/* ---------- 2. not enough new terms in the ads: well-known data-world words from Gemini ---------- */
if (need() > 0) {
  try {
    const known = vocab.words.filter((w) => w[3] === CAT).map((w) => w[0]);
    const res = await gemini(
      'You build vocabulary lessons for Hebrew-speaking English learners who want to work as data analysts.',
      `Suggest ${need() + 5} English words or short terms (1-3 words) that data analysts commonly read and say at work, in job ads and in interviews: analysis, statistics, metrics, business, product and communication vocabulary (e.g. outlier, benchmark, granular, root cause, trade-off).
Do not suggest tool, product or company names, and none of these, which the learner already has: ${known.join(', ') || '(none yet)'}.
For each: "term", "he" = its most common Hebrew meaning in this professional context (1-4 words, natural Hebrew with correct spelling), "pos" = noun|verb|adjective|adverb|compound|phrase|other, "level" = its CEFR level (A1-C2), "m" = one short sentence in natural Hebrew that explains what it means at work, "ex" = a natural sentence like one from a data analyst job ad or a work meeting that contains the term, "exHe" = its Hebrew translation.
Return ONLY JSON: {"words": [{"term": "...", "he": "...", "pos": "...", "level": "...", "m": "...", "ex": "...", "exHe": "..."}]}`);
    for (const x of (res && res.words) || []) {
      if (need() <= 0) break;
      const t = String(x.term || '').trim();
      if (!/^[A-Za-z][A-Za-z/'-]*( [A-Za-z][A-Za-z/'-]*){0,2}$/.test(t) || have.has(key(t)) || overlaps(key(t)) || blocked(t)) continue;
      if (!termRe(t).test(x.ex || '') || blocked(x.ex) || !goodHe(x.he) || !goodHe(x.m) || !goodHe(x.exHe)) continue;
      add(t, x, x.ex, x.exHe, 'g');
    }
  } catch (e) { console.warn('data words: gemini (general) failed:', e.message); }
}

if (added) {
  vocab.updated = today; meanings.updated = today;
  fs.writeFileSync('data/vocab.json', JSON.stringify(vocab));
  fs.writeFileSync('data/meanings.json', JSON.stringify(meanings));
}
fs.writeFileSync(REJECTED_FILE, JSON.stringify([...rejected].sort()));
console.log(`data words: ${ads.length} ads, ${candidates.length} candidates · added ${added} (${fromAds} from the ads, ${added - fromAds} general) · ${vocab.words.filter((w) => w[3] === CAT).length} in the section`);

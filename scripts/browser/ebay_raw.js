/* Ungraded eBay sales for promo cards with no TCGplayer listing (tcg: null in scripts/promos.json).
   For each such card, open its rawSearch as a sold search, newest first:
     https://www.ebay.com/sch/i.html?_nkw=<rawSearch with +>&LH_Sold=1&LH_Complete=1&_ipg=240&_sop=13
   set window.R = {k, inc:[...], exc:'...', rawExc:'...'} from promos.json (strings, as in the file), then run this.
   It keeps titles matching all inc, and neither exc nor rawExc, sold on/after FROM, and prints one
   raw/rawsales.txt line: KEY:<MMDD>-<price>[x][-itemId] (item id only within the last 30 days, like ebay_export.js). */
const FROM = '2026-08-28', CUT30 = '2026-10-27';
for (let i = 0; i < 20 && document.querySelectorAll('li.s-card').length < 5; i++) await new Promise(r => setTimeout(r, 300));
const inc = R.inc.map(s => new RegExp(s)), exc = new RegExp(R.exc), rexc = new RegExp(R.rawExc);
const toks = []; let seen = 0, kept = 0;
document.querySelectorAll('li.s-card').forEach(e => {
  const t = e.innerText.split('\n').map(s => s.trim()).filter(Boolean);
  const d = t.find(s => /^Sold /.test(s)); if (!d) return; seen++;
  const id = e.querySelector('a[href*="/itm/"]')?.href.match(/itm\/(\d+)/)?.[1]; if (!id || id == '123456') return;
  const title = t[t.indexOf(d) + 1].toLowerCase().replace(/[’']/g, '');
  if (!inc.every(r => r.test(title)) || exc.test(title) || rexc.test(title)) return;
  const pi = t.findIndex(s => /^\$[\d,.]+/.test(s)); if (pi < 0) return;
  let p = t[pi].replace(/[^0-9.]/g, ''); if ((p.match(/\./g) || []).length > 1) p = Math.min(...p.match(/\d+\.\d\d/g).map(Number));
  const iso = new Date(d.replace('Sold ', '')).toISOString().slice(0, 10); if (iso < FROM) return;
  const bo = e.querySelector('.strikethrough') ? 'x' : '';
  toks.push(iso.slice(5).replace('-', '') + '-' + Math.round(+p) + bo + (iso >= CUT30 ? '-' + id : '')); kept++;
});
window.RAWLINE = R.k + ':' + toks.join(' ');
'seen ' + seen + ', kept ' + kept + '\n' + RAWLINE

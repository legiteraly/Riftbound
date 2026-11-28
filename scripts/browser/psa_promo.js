/* Run on a PSA pop set page that holds one of the promo cards in scripts/promos.json (see RUNBOOK step 1b).
   Set window.WANT first: { '<psaRow>': '<KEY>' } for the cards on this page, e.g.
   window.WANT = {'195a': 'SFD-195A-CN'};
   Output lines for raw/pop_promo.txt: KEY~psa9~psa10~total. Rows are matched on the card number column;
   if a number appears more than once (e.g. a serialized parallel), the row whose name/variant text matches
   window.NOT (a regex, optional) is skipped. */
for (let i = 0; i < 40 && document.querySelectorAll('table tbody tr').length < 2; i++) await new Promise(r => setTimeout(r, 300));
const n = s => parseInt((s || '0').replace(/,/g, '')) || 0;
const rows = [...document.querySelectorAll('table tbody tr')].slice(1).map(r => {
  const c = [...r.children]; const f = x => (x?.innerText || '').split('\n')[0].trim();
  const g = c.slice(4).map(f);
  return { no: f(c[1]).toLowerCase(), txt: c[2].innerText.replace(/\s+/g, ' '), p9: n(g[10]), p10: n(g[11]), t: n(g[12]) };
});
const out = [], miss = [];
for (const [row, key] of Object.entries(window.WANT)) {
  const hit = rows.filter(r => r.no === row.toLowerCase() && !(window.NOT && window.NOT.test(r.txt)));
  if (hit.length !== 1) { miss.push(row + ' (' + hit.length + ' rows: ' + hit.map(h => h.txt.slice(0, 40)).join(' | ') + ')'); continue; }
  out.push([key, hit[0].p9, hit[0].p10, hit[0].t].join('~'));
}
window.OUTP = out;
out.join('\n') + (miss.length ? '\nNOT FOUND: ' + miss.join('; ') : '')

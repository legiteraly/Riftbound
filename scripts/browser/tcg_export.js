/* After all TCGplayer pages: print "L num market low productId" for chase numbers (above the set size, or SP#).
   Signature numbers come out as e.g. 299S; T1 Signature Edition cards as T1S001. Read E in slices of ~30 lines. */
const st = JSON.parse(localStorage.getItem('tpx')); const base = { O: 298, S: 221, U: 219, V: 166 };
// T1: keep only the regular Signature Edition cards (T1S, not serial numbered, not the T1A Player Bundle) -> "T T1S001 ...".
window.E = Object.entries(st).filter(([p, v]) => { const no = (v[1] || '').split('/')[0];
    if (v[0] == 'T') return /^T1S \d+$/.test(no) && !/Serial/i.test(v[2]);
    return /^SP/.test(no) || parseInt(no) > base[v[0]]; })
  .map(([p, v]) => [v[0], v[1].split('/')[0].replace('*', 'S').replace(' ', ''), v[3] || 'NA', v[4] || 'NA', p].join(' ')).sort();
E.length + ' rows'

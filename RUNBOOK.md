# Weekly update (Thursdays)

Run by Claude in the user's Chrome (signed-in browser). Take it slow; don't fight blocks or CAPTCHAs —
if a site blocks, stop, keep last week's file for that source and note it in the commit message.

Set `RUN` = today, `FROM` = today − 90 days, `CUT30` = today − 30 days.

## 1. PSA population (≈4 page loads)

Open each set page and run `scripts/browser/psa_extract.js`; read `OUT` in slices and save to `raw/pop_<set>.txt`.

| file | page |
|---|---|
| pop_ogn.txt | https://www.psacard.com/pop/tcg-cards/2025/riftbound-league-legends-ogn-origins/321586 |
| pop_sfd.txt | https://www.psacard.com/pop/tcg-cards/2026/riftbound-league-legends-sfd-spiritforged/330812 |
| pop_unl.txt | https://www.psacard.com/pop/tcg-cards/2026/riftbound-league-legends-unl-unleashed/338987 |
| pop_ven.txt | https://www.psacard.com/pop/tcg-cards/2026/riftbound-league-legends-ven-vendetta/347862 |

Check for new chase cards (new overnumbered/SP rows, reprints). New cards are picked up automatically once they're in the pop files.

### 1b. Promo cards (≈3 page loads)

The promo cards in `scripts/promos.json` (T1 Signature Edition, Lunar Revel Irelia, Korean MSI Yasuo) live in their own
PSA sets. For each set below, open the page, set `window.WANT` (and `window.NOT` if given), run
`scripts/browser/psa_promo.js`, and write the lines to `raw/pop_promo.txt` (KEY~psa9~psa10~total, 7 lines in all).
Serialized T1 rows are numbered `001*` etc., so an exact match on `001` skips them.

| page | WANT |
|---|---|
| https://www.psacard.com/pop/tcg-cards/2026/riftbound-league-legends-t1s-x-t1-2025-worlds-champion-signature-edition/352543 | `{'001':'T1S-001','002':'T1S-002','003':'T1S-003','004':'T1S-004','005':'T1S-005'}` |
| https://www.psacard.com/pop/tcg-cards/2026/riftbound-league-legends-simplified-chinese-sfd-spiritforged/331019 | `{'195a':'SFD-195A-CN'}` |
| https://www.psacard.com/pop/tcg-cards/2026/riftbound-league-legends-korean-ogn-origins/347496 | `{'076b':'OGN-076B-KR'}` |

If PSA redirects to its sign-in page, the user's PSA session has expired: stop PSA (all sets), keep last week's pop files and
say so in the summary. Don't sign in.

## 2. TCGplayer raw prices (≈12 page loads)

`localStorage.removeItem('tpx')`, then for each set (origins, spiritforged, unleashed, vendetta) and each page
(`&page=1,2,3`) open the grid search URL in `tcg_grab.js` and run it. Also open the T1 search URL in `tcg_grab.js` (one page) and run it;
`tcg_export.js` keeps only the 5 regular T1S cards (no serials, no T1A Player Bundle) as `T T1S001 ...`. Then run `tcg_export.js` and save `E`
to `raw/tcg.txt`. Every chase card in the pop files should have a line (148 lines: 143 set cards + 5 T1).

## 3. eBay sold PSA 9/10 (≈30 page loads)

1. Open the sold search in `ebay_page.js`, run `localStorage.removeItem('eb')`, then run `ebay_page.js`
   repeatedly until `last` is older than `FROM`.
2. `python3 scripts/make_classifier.py`, paste `scripts/browser/ebay_classify.js` into the tab.
3. Run `window.DEF=<raw/defs.json>;` then `ebay_pass2.js`.
4. Spot-check ~20 matched titles against their keys, including a few promo matches (T1S-*, SFD-195A-CN, OGN-076B-KR).
   The promo rules run first and skip the Chinese/Korean filter; serialized T1 and Player Bundle titles must not match.
5. Edit RUN/FROM/CUT30 in `ebay_export.js`, run it, `get_page_text`, save to `raw/ebay1.txt`;
   set the page to `REST`, read again, save to `raw/ebay2.txt`.

### 3b. Raw prices for promos with no TCGplayer listing (2 page loads)

For each card in `scripts/promos.json` with `"tcg": null` (SFD-195A-CN, OGN-076B-KR), open its `rawSearch` as a sold
search (`https://www.ebay.com/sch/i.html?_nkw=<rawSearch>&LH_Sold=1&LH_Complete=1&_ipg=240&_sop=13`), set
`window.R = {k, inc, exc, rawExc}` from the file, edit FROM/CUT30 in `scripts/browser/ebay_raw.js`, run it, and write the
printed line to `raw/rawsales.txt` (one line per card, replacing last week's). The raw price is the median of the last
30 days (90 if fewer than 3 sales), after the same 2.5× outlier rule.

## 4. Build and publish

```
python3 scripts/build_data.py --date $RUN
python3 scripts/build_preview.py   # optional: render preview/index.html and look at it
git add raw site/data && git commit -m "Weekly data $RUN" && git push
```

`history.json` keeps one row per card per week; never delete old rows — the graphs depend on them.

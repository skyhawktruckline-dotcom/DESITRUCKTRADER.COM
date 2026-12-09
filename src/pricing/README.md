# Pricing section

`pricing-section.html`, `pricing-section.css` and `pricing-gate.js` are generated from the standalone drop-in
(`/workspace/desitrucktrader/pricing/pricing-section.html`) by `/workspace/desitrucktrader/sync_pricing_into_site.py`.
Re-run that script after editing the drop-in instead of editing these three files by hand.

Differences from the drop-in: the lead form posts to `POST /api/leads` (field `type` = private | dealer) and only
unlocks prices when the server accepts it; the `?preview=` screenshot helpers are removed.
The price gate is a soft gate: prices exist in the page source. Plan amounts that are actually charged live in
`contracts/pricing.ts` and are enforced on the server.

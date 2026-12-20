# Shilin Night Market walking map

Multilingual food map with zoom, shop and landmark details, Google Maps / Apple Maps walking directions, and MRT / bus information.

Website: https://shilin-walk-map.github.io/

Language pages: [ja](https://shilin-walk-map.github.io/ja/) · [zh-hant-hk](https://shilin-walk-map.github.io/zh-hant-hk/) · [ko](https://shilin-walk-map.github.io/ko/) · [en-us](https://shilin-walk-map.github.io/en-us/) · [zh-hans](https://shilin-walk-map.github.io/zh-hans/) · [en-ph](https://shilin-walk-map.github.io/en-ph/) · [en-sg](https://shilin-walk-map.github.io/en-sg/) · [vi](https://shilin-walk-map.github.io/vi/) · [th](https://shilin-walk-map.github.io/th/) · [en-my](https://shilin-walk-map.github.io/en-my/) · [en](https://shilin-walk-map.github.io/en/) · [zh-hant](https://shilin-walk-map.github.io/zh-hant/)

## Hosting

GitHub Pages organization home: `shilin-walk-map/shilin-walk-map.github.io`, publish the `main` branch, root folder. Static HTML/CSS/JavaScript; no server or API key is required. Each edition has pre-rendered localized text, canonical URL, and reciprocal language links.

Paper maps: 12 one-page A4 landscape PDFs are available through the download button in each language edition. All QR codes link to https://shilin-walk-map.github.io/. No printable PNG downloads are provided.

Map locations are illustrations. Walking directions open in the selected map service. Transport schedules have a review date and official source links on the website.

Font licenses are included under `assets/webfonts/`. Third-party names, logos, and photographs retain their respective rights; this repository does not grant a blanket asset license.

## Business reference data, 2026-12-18

`catalog/` contains a first import of 31 branches/locations and 12 editorial editions. It is the source of the published shop information. The map still reads `data.js` for navigation and ranking; `business-data.js` and the pre-rendered language guides are generated from the catalog. Paper maps and PDFs are unchanged.

Each branch has a pinned ID in `catalog/id-registry.json`. Translation and ranking changes never change that ID. Edition labels live separately in `catalog/editions.json`, joined by `placeId`. They are editorial wording unless individually supported by language-specific evidence. The operator's connection to 寒天Q棒 and its editorial second-place placement are explicit.

Public-source research reviewed all 15 food vendors on 2026-12-18. The first pass added 43 references and 15 change events; the subsequent direct Google Maps UI review added 19 sources and 15 more events. All 15 now have reference hours (five partial schedules), 11 have dated or undated price examples, and 14 have published payment information. These are source claims, not verified current availability. `catalog/research.json` preserves previous reviews, examined references and unknown reasons; `catalog/maps-review-20261218.json` retains the public listing excerpts and branch matching limits. No merchants were contacted and there were no on-site visits.

Food records use schema 1.2.0 and separate `regularClosures` from `openingHours`. A Maps “closed” label is never promoted to a fixed holiday. Fixed closure assertions require a directly read official merchant announcement; none was verified in this revision, so all 15 remain unknown. The five Maps rest days are unknown schedule days, not confirmed holidays. A seven-day reference schedule does not establish that a shop never closes. Older third-party closure claims remain in history, not in current fixed closure assertions.

Schema 1.1 adds `published_source` evidence, `checkedOn` (retrieval), `sourcePublishedOn` (publication), coverage notes, explicit unknown weekdays, and in-store versus delivery price channels. Publication and retrieval never become invented visit/observation dates. A cash entry marked `known_methods_only` is not a cash-only claim. `reported_cash_only` means the cited source says cash only, not that we reverified it today. Prices are examples, not full menus; dated, seasonal and undated caveats must accompany answers. A conflicting schedule is kept wholly or partly unknown. Historic early-2025 pepper-bun prices and old Q棒 prices were not promoted to current prices.

Every factual field carries `value`, `evidenceState`, `sourceRefs`, `observedOn`, and `reviewAfter`. `recordUpdatedOn` means the record was edited/imported, not that its facts were reverified. Unknown hours, prices, payments, operating status and GPS remain `null`. Illustration x/y must never be used as latitude/longitude. Previously confirmed addresses are historical evidence. The 2026-11-10 no-restroom report concerns only 7-ELEVEN 文林門市 on Dabei Road.

Build and inspect the reference data with Node (no runtime dependencies):

```sh
node scripts/build-catalog.mjs
node scripts/build-business-web.mjs
node --test scripts/test-catalog.mjs
node scripts/query-catalog.mjs --q 寒天 --edition jp --as-of 2026-12-18
node scripts/query-catalog.mjs --id slm-p0022
```

Validate all records against the JSON Schema 2020-12 contract:

```sh
python -m pip install -r scripts/requirements-data.txt
python scripts/validate-catalog-schema.py
```

Generated files under `data/v1/` provide an aggregate, one JSON file per ID, edition lists, provenance index, import history, quality inventory and manifest. `data/client.mjs` filters static records by ID/text/edition/type. These files are **not** a real-time database or server-side API. The manifest explicitly excludes open-now, live prices and nearest-GPS queries. No public reuse license is granted yet.

Edit the catalog, not generated exports. Preserve old IDs and source notes. Each subsequent record edit must append a dated event to `catalog/changes.json`, with `changedFields`, source IDs, previous record hash and resulting record hash (SHA-256 of compact `JSON.stringify(record)`). The builder rejects a record whose latest event hash does not match, or whose history chain is broken. Import history starts on 2026-12-18; earlier changes are not reconstructed. Git review protects the append-only convention; the local file is not a tamper-proof audit log.

Serve the checkout with a static server that supports `.mjs` as JavaScript and open `/data/` for the reference inspector. The utility inspector has `noindex`; localized guide facts are rendered in crawlable HTML. Proposed three-month and one-year milestones and review intervals are in `catalog/policy.json`. Review windows are editorial maintenance targets, not guarantees of current accuracy. Store contact, evidence capture, change review and a sustainable maintenance owner are prerequisites for real-time claims and a later dynamic API/MCP service.


## Branch discovery and citation pages

`/shops/` and seven localized directories link to 15 stable branch pages each. English regional map editions share the English branch pages. Canonical URLs and reciprocal hreflang links distinguish language versions; stable branch IDs, not ranks, identify shops. Individual pages contain source-linked reference values with explicit unknowns. Unknown fixed closures and unverified prices are not promoted to structured opening hours or offers.

`/data/` is an indexable Dataset/DataCatalog landing page. The utility inspector is at `/data/explorer/` with noindex. Public JSON, per-branch Markdown, a combined Markdown reference and provenance CSV are linked from the data manifest. `/about/data/` explains methods, dates, corrections and the operator connection to 寒天Q棒. `llms.txt` is an optional link index, not a guaranteed ranking or ingestion mechanism.

After editing catalog records, rebuild in this order:

```sh
node scripts/build-catalog.mjs
node scripts/build-business-web.mjs
node scripts/build-discovery.mjs
node scripts/build-visitor-answers.mjs
node scripts/build-self-service.mjs
node scripts/build-identity-routes.mjs
node scripts/build-analytics.mjs
node --test scripts/test-catalog.mjs
```

The discovery builder updates actual content-change dates in the sitemap, preserves map-image sitemap entries, adds crawlable links from existing pages, and writes manifest hashes for the additional text exports. It never treats a build date as a new fact verification. Source factual values and the PDFs are unchanged by discovery generation.


## AI referral measurement

`analytics.js` loads GA4 only after opt-in, on the production hostname, with a valid public measurement ID in `analytics-config.js`. `scripts/build-analytics.mjs` instruments generated maps, guides and source-based branch pages. The discovery builder reapplies it automatically. No merchant factual values, PDF content or entry routing are changed.

`ai_referral_landing` measures recognized AI click-through, not no-click citations. `ai_source` and `attribution_method` distinguish HTTP referrers, explicit UTM labels and a carried source label. A carried URL can be shared; it is not proof of a fresh AI answer. Generic Google/Bing referrals are never inferred to be AI. `navigation_click`, `pdf_download_click`, `map_open_click` and `shop_details_open` use permanent branch IDs where available; clicks do not prove arrival or completed downloading. No visitor coordinates, names, emails, full search queries or navigation destination strings are intentionally sent. Campaign parameters are restricted to slug-like values. Advertising storage, personalization and Google signals are disabled.

Citations and impressions must be read separately in Bing Webmaster AI Performance and Google Search Console Generative AI Performance. Those reports only cover their supported products; they cannot reveal all ChatGPT/Claude/Gemini citations. Referrer suppression, analytics blocking and refusal of consent make site traffic incomplete.

## Visitor answers, corrections and sharing

`/help/` and seven localized equivalents contain four source-aware topics: transport from Taipei Main/Ximen and back, restroom access, payment methods, and hours/closing days. The eight FAQ editions use reciprocal language links and ordinary crawlable HTML. FAQ structured data matches the visible answer; it does not imply rich-result eligibility or AI citation guarantees. English regional editions share the English answers.

Edit editorial translations in `scripts/visitor-answer-copy.mjs`. The visitor-answer builder runs **after** the discovery builder and **before** analytics instrumentation; rebuilding discovery alone would replace the additional footer links. The literal source-read date in the builder must only be changed when the corresponding sources are actually read. The transport and station-facility links were checked on 2026-12-18. A content rebuild is not new merchant verification.

`/data/review/queue.json` is a follow-up list derived from the catalog, not a claim that merchants were contacted. Missing values remain unknown. Direct merchant confirmation requires dated evidence and the existing catalog change-event process. `.github/ISSUE_TEMPLATE/data-correction.yml` collects proposed corrections; issues do not automatically alter published facts. Do not publish private contact details or unauthorized media.

`/reuse/` provides stable map, answer, shop and PDF links with citation examples. It grants no new redistribution license for photos, logos, third-party text or the dataset. The operator connection to 寒天Q棒 and editorial nature of Top10 placement remain disclosed. Outreach drafts and private measurement observations are not included in this public repository.

New answer visits use the consent-based `page_type=visitor_answer`; the sharing page uses `page_type=reuse`. Existing AI referral, navigation and PDF events remain available. Compare equal complete reporting periods and keep platform citations, search impressions and click-through events separate; unavailable results are unknown, not zero. There is no new automated recurring reporting task.

## Self-service improvements (2026-12-19)

The visitor questions now include source-listed price examples in eight languages. Hours and price tables are generated from the existing catalog with original source-read, observation and effective dates. Nothing is promoted to current verified pricing or open-now information. `scripts/self-service-copy.mjs` contains editorial labels; Chinese shop and menu identities are retained.

Run `node scripts/audit-public-sources.mjs` when you want an anonymous HTTP availability check of currently cited food-vendor sources. It updates `data/review/source-health.json` only, not any merchant fact. HTTP success does not validate content; 404/403 does not establish a business closure. No login or private credentials are used. The most recent completed check should exist before running the self-service builder; do not relabel an old check as new by rebuilding pages.

Run `scripts/build-self-service.mjs` after the visitor-answer builder and before analytics instrumentation. This adds responsive reference tables, public canonical-link copying, user-initiated native sharing, social image metadata, the machine-readable `/data/answers/index.json`, and source-health presentation. Source read dates are not changed. Social preview images reuse the existing corresponding map images; no PDF contents or third-party media license changes are made. Native sharing requires the visitor's own click and destination choice; no outreach messages are automatically sent.

## Branch identity, editorial walks and readable history (2026-12-21)

`/branches/`, `/walks/`, `/updates/` and seven localized versions provide branch disambiguation, three time-budget scenarios and readable edit history. The identity section is also present on each of the 120 shop pages. A permanent branch ID is independent of language or Top10 position. Co-located address records remain separate. Verified geographic coordinates and storefront descriptions are unknown; illustration pixels are never treated as latitude/longitude.

Three Google Place IDs were imported from the retained 2026-12-18 name-and-address browser review, with a source and an append-only hash-linked change event for each. This import is not a fresh Maps visit, relocation, opening or current trading-status verification. Google navigation for those three records can use the recorded ID. All other identifiers remain unknown; Apple directions continue using the existing address query.

The 30/60/90-minute values are visitor time budgets, not measured durations. Distances, walking time, queues, rain cover and accessibility are unknown. The short scenario uses the station/market area; classic and unhurried scenarios use the maintainer-selected existing loop, with explicitly optional landmark stops for the latter.

`data/updates/values.json` retains only historical values recovered from exact record-hash matches to Git snapshots and retained data versions. The initial release recovered 18 before snapshots and 33 after snapshots. Missing prior values are not reconstructed from today's record. Public source dates stay separate from record-edit dates. `scripts/enhance-history-values.mjs` renders those snapshots; a value in historical data is not a current recommendation.

Run the identity/routes builder after self-service and before analytics instrumentation. It requires the retained history values file. `scripts/prepare-branch-identifiers.mjs` is an idempotent provenance import, not a routine live recheck. Subsequent factual edits must continue the catalog change-event chain and refresh derived exports. Analytics page types `branch_identity`, `walk_plan`, and `change_log` preserve opt-in behavior. This work does not modify paper PDFs.

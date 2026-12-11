# TLGB daily SEO log

Newest first. One entry per run: date, what changed, the measure before and after, commit, and anything Ed needs to do.

## 2026-12-11
- The /landscaping-subcontractors and /groundworks-subcontractors pages had no links to them from any page in the sitemap. Added both, plus the /trades guide index, to the site footer, and added a short line linking to both at the foot of /trades.
- Measure (live crawl of all 337 sitemap pages, before and after): pages linking to /landscaping-subcontractors 0 to 337; to /groundworks-subcontractors 0 to 337; to /trades 37 to 337. All 337 pages returned 200 after the deploy. Not a ranking or traffic claim.
- No Search Console data available to this run (not connected).
- Commit 3edb431.
- Ideas for later: 23 sitemap pages have titles over 60 characters (homepage 72) and 13 have descriptions over 160 (homepage 194); 335 pages share the homepage's og:title; one vacancy page has no canonical tag; many /find and /b pages have only one internal link.

## 2026-12-10
- Rewrote the title and description rules for trade area pages (/find), business profiles (/b) and trade guides (/trades) so they are short enough to show in full, with a shared helper in lib/seoText.ts. Fixed "in Stevenage area" wording in area page titles. Area page descriptions now name the businesses listed.
- Measure (live site, 274 directory pages in the sitemap): title of 60 characters or fewer AND description of 160 or fewer, 13 (5%) to 274 (100%). Titles alone 26 to 274; descriptions alone 105 to 274; longest title 710 to 60 characters. No duplicate titles or descriptions. Not a ranking or traffic claim.
- No Search Console data available to this run.
- Commit bb5052f.
- Ideas for later: 153 of the 173 trade-and-area pages list only one business, so consider dropping the thinnest from the sitemap or merging them; breadcrumb data on /find and /b pages; structured data on /contact, /legal and the other top-level pages; homepage H1 names no service; link /landscaping-subcontractors and /groundworks-subcontractors from more pages.

## 2026-12-09 (second run)
- Added Article and breadcrumb structured data (new shared component app/GuideLd.tsx) to the 14 how-to guides at /guides/[slug], plus /guides/finding-leads, /guides/winning-tenders and /guides/retention-ban. No dates were added, as the pages carry none.
- Measure: guide pages (excluding the /guides index) with structured data, 3 of 20 (15%) to 20 of 20 (100%). Breadcrumb data on guide pages, 0 of 20 to 20 of 20. Counted from the code and the sitemap list; not a ranking or traffic claim.
- No Search Console data available to this run.
- Ideas for later: structured data on /landscaping-subcontractors and /groundworks-subcontractors; check /find area pages for thin content; shorten long titles; homepage H1; internal links from guides to trade pages.

## 2026-12-09
- Added canonical tags to 41 sitemap pages that had none, and descriptions to /join, /contractors/join and /legal. Better title on /join.
- Measure: sitemap pages with a canonical tag, 271 of 312 (87%) to 312 of 312 (100%). Checked live on /join.
- Commit 3273b83.
- Ideas for later: homepage H1 names no service; check structured data coverage; shorten long titles; many /find area pages may be thin (check they have real listings and distinct text); breadcrumbs on guides; internal links from guides to trade pages.

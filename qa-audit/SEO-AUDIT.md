# SEO & Content Audit — easychickenrecipes.us

Read-only audit, 18 December 2026. Live site https://easychickenrecipes.us/ plus Astro source in this repository (`src/data/recipes.json`, not Markdown). No code or content was edited; this report is the only change. Fix list is for David's review and approval before any edits.

## Summary scorecard

| Metric | Count |
|---|---|
| URLs audited (dist HTML pages) | 253 (152 indexable + 100 print/noindex + 404.html) |
| Recipes audited | 100 |
| Critical errors | 0 |
| Warnings | 8 issue groups (below) |
| Passed check groups | 24 |

Live checks were reachable from the audit machine: all 9 protected URLs returned HTTP 200, robots.txt and sitemap-index.xml 200, and a non-existent URL returned a true HTTP 404. Redirect chains and www-to-non-www were not re-tested in this pass (verified in earlier deployment checks); internal-link resolution was verified against the built `dist/`, which matches what is deployed.

## 1. Protected URLs & technical crawlability

| Check | Result | Severity |
|---|---|---|
| 9 protected URLs live (`/`, `/recipes/`, `/tuscan-chicken-and-orzo/`, `/recipe-category/oven-baked/`, `/recipe-difficulty/beginner/`, `/author/izabela/`, `/about-us/`, `/contact-us/`, `/terms-and-conditions/`) | All HTTP 200 live, all present in dist | Pass |
| Internal links resolve | 0 broken internal links in dist (one apparent `/${r.s}/` hit is a JavaScript template string in the search script, not a link) | Pass |
| Trailing-slash consistency | 0 internal links missing trailing slash; Astro `trailingSlash: 'always'` | Pass |
| robots.txt | `Allow: /`, blocks nothing (CSS/JS/images crawlable), points to `https://easychickenrecipes.us/sitemap-index.xml` | Pass |
| Sitemap | sitemap-0.xml lists 152 URLs = exactly the 152 indexable pages; 0 print URLs, 0 drafts, 0 empty archives, nothing missing, nothing extra | Pass |
| Canonical | All 152 indexable pages self-referencing HTTPS non-www trailing-slash canonical. Print pages intentionally have none (noindex) | Pass |
| `lang="en-US"` | Present on all 253 pages | Pass |
| 404 | 404.html exists; live non-existent URL returns true HTTP 404 (Nginx `error_page 404 /404.html`) | Pass |

## 2. On-page SEO & metadata

| Check | Result | Severity |
|---|---|---|
| Title uniqueness | 0 duplicates across 253 pages | Pass |
| Title length 50–60 chars (152 indexable pages) | 40 in range, 110 under 50, 2 over 60 (home 73, `/recipe-category/10-ingredients-or-less/` 61). Short titles are mostly `<Recipe> \| Easy Chicken Recipes` for short dish names, e.g. Buffalo Wings 36 chars. Not an error, but ranking/CTR headroom | Warning |
| Meta description uniqueness | 0 duplicates; present on all 152 indexable pages (absent on print/noindex by design) | Pass |
| Meta length 120–155 | 80 in range, 69 under 120, 3 over 155 (max 167, `/chicken-tetrazzini/`). Shortest: privacy 40, terms 52, contact 77 chars. Recipe descriptions double as meta, 21 recipes under 120 chars | Warning |
| Exactly one H1 | All 253 pages | Pass |
| Heading hierarchy | 50 indexable pages skip a level, almost all H2→H4 (footer/sidebar headings) or H1→H3 on archives. Cosmetic for SEO, minor accessibility point | Warning |
| Slugs | All 100 recipe slugs clean lowercase hyphenated, no dates/stop-word bloat | Pass |
| Open Graph | og:title/description/url/locale `en_US` on all 152 indexable pages. **og:image missing on 51 indexable pages** (recipe index, 42 category archives, 2 difficulty archives, author, about, contact, pillar guide, legal): only home + 100 recipes pass an `ogImage` prop in `src/layouts/Base.astro` | Warning |
| Twitter cards | card/title/description on all 152; twitter:image missing on the same 51 pages | Warning |

## 3. Structured data (JSON-LD)

| Check | Result | Severity |
|---|---|---|
| JSON-LD parses | All blocks valid JSON: Recipe ×100, BreadcrumbList ×142, FAQPage ×101, Person ×1, WebSite ×1 | Pass |
| Recipe schema completeness | name, image, author, description, prepTime, cookTime, totalTime, recipeYield, recipeCategory, recipeCuisine, recipeIngredient, recipeInstructions present on all 100. **`datePublished` and `dateModified` missing on all 100** (no date fields exist in `src/data/recipes.json`; not invented here). Google recommends both for recipe rich results | Warning |
| Schema matches visible/data | Systematic check of name, description, prep/cook times, ingredient count, step count against `recipes.json`: 0 mismatches | Pass |
| Fake ratings/reviews | Zero `aggregateRating`, zero review counts anywhere | Pass |
| BreadcrumbList | Present on recipes + category archives, **but recipe schema breadcrumb (Home > Recipes > Title) does not match visible breadcrumb (Home > Chicken Recipes > One-Pot Dinners > Title)** on all 100 recipe pages | Warning |
| FAQPage | 101 pages (100 recipes + pillar guide), all have visible FAQ accordions; none where FAQ absent | Pass |
| Person | `/author/izabela/` valid Person (name, image, jobTitle, url, worksFor) | Pass |
| WebSite + SearchAction | Homepage valid, target `/recipes/?q={search_term_string}` | Pass |

## 4. Content quality, E-E-A-T, US localization

| Check | Result | Severity |
|---|---|---|
| Thin/placeholder recipes | 0 missing intro, equipment, tips, notes, storage; every recipe has exactly 3 FAQs, 5–6 steps, intro over 200 chars | Pass |
| Template artifacts | No Lorem Ipsum, TODO, bracketed placeholders, placeholder names, or UI emojis (0 in dist). "placeholder" hits are HTML input attributes only | Pass |
| Fake numbers | No fake ratings, reviews, follower counts, or calories | Pass |
| US spelling | 0 hits for flavour, favourite, coriander, single/double cream, organise/organised, whilst in recipes or dist | Pass |
| Temperatures | 165°F guidance in 100/100 recipes; °F used in recipe data | Pass |
| Trust pages | Author 458 words, About 380, Contact 219, Terms 372, Privacy 354 (visible text incl. chrome); complete original text, no placeholders. Contact is the thinnest; forms are mailto-only until a provider is connected (known open item) | Pass |
| Ingredient promise | 27 recipes ≤5 ingredients, 59 ≤7, 99 ≤10, 1 at 12 (Chicken Birria Tacos) vs "10 Ingredients or Less" brand promise | Warning |

## 5. Internal linking & image SEO

| Check | Result | Severity |
|---|---|---|
| Orphan pages | 4 indexable orphans with zero incoming internal links: `/recipe-category/drumsticks-chicken/`, `/recipe-category/ground-chicken/`, `/recipe-category/whole-chicken/`, `/recipe-category/wings-chicken/` (cut archives not linked from menus/index). 404.html correctly unlinked | Warning |
| Recipe contextual links | Every recipe page links to 4 related recipes plus category/method hubs (27 hub links incl. nav); pillar guide linked sitewide. Exceeds 2–3 requirement | Pass |
| Image filenames | 505 files in `public/images/`, all descriptive lowercase, no IMG_/hash names | Pass |
| Alt text | 2,320 img tags, 0 missing alt | Pass |
| Format/dimensions | All WebP, all img tags carry width+height (CLS-safe) | Pass |
| Duplicate heroes | No photo reused across different recipes (`photo` field unique per recipe); homepage audited separately at 59 spots / 59 distinct recipes | Pass |

## Priority fix list (awaiting David's approval, nothing edited)

1. **Warning — Recipe schema dates.** `src/data/recipes.json` + `src/pages/[slug].astro`: add real `datePublished`/`dateModified` per recipe (use actual publish dates, do not invent) and emit in Recipe JSON-LD. All 100 recipes.
2. **Warning — og:image/twitter:image on 51 pages.** `src/layouts/Base.astro`: add a default ogImage fallback (e.g. hero or Izabela portrait) when no prop is passed, or pass ogImage from archive/trust templates.
3. **Warning — Breadcrumb schema mismatch.** `src/pages/[slug].astro` line 15: make BreadcrumbList match visible crumbs (Home > Chicken Recipes > method/category > title) or simplify visible crumbs to match schema.
4. **Warning — 4 orphan cut archives.** Link drumsticks/ground/whole/wings cut archives from `/recipes/` filter area or footer, or noindex/remove them if not wanted. Files: `src/pages/recipes/`, `src/pages/recipe-category/[slug].astro`.
5. **Warning — Title/meta length headroom.** 110 titles under 50 chars, 69 metas under 120. Optional: lengthen recipe title pattern (e.g. add method/benefit) and extend short descriptions in `recipes.json`; trust-page metas (privacy 40, terms 52, contact 77) are quick wins in their `.astro` files.
6. **Warning — Heading skips.** Footer/sidebar H4s after H2 on 50 pages; demote to H3 or styled divs in `src/layouts/Base.astro` / sidebar markup.
7. **Warning — Birria 12 ingredients.** Either trim Chicken Birria Tacos to 10 counted ingredients or accept the one exception to the brand promise.
8. **Known open items (not SEO defects):** newsletter/contact forms mailto-only, social icons point to platform homepages until real profile URLs supplied, calories omitted until calculated.

## Honest limits

Live HTTP status verified for protected URLs, robots, sitemap and 404 only; full-site live crawl, redirect chains, Core Web Vitals and Search Console data were not tested. Schema validated by parsing and field checks, not Google's Rich Results Test. Content originality checked by artifact/placeholder scans, not external plagiarism tools.

# Post-Launch SEO Verification — easychickenrecipes.us

Date: 2026-12-18. Scope: live site (curl, browser UA) + local `dist/` (294 HTML files, 120 recipes). Read-only.

## 1. Sitemap, robots, indexation

| Check | Result |
|---|---|
| `robots.txt` live HTTP 200, `Allow: /`, blocks nothing | Pass |
| `robots.txt` points to `https://easychickenrecipes.us/sitemap-index.xml` | Pass |
| `sitemap-index.xml` live HTTP 200 | Pass |
| `sitemap-0.xml` live HTTP 200 | Pass |
| Exact URL count in `sitemap-0.xml` (live and dist identical) | **173 URLs** |
| All 20 Batch 1 + Batch 2 URLs in sitemap | Pass (20/20) |
| `/print/*` URLs in sitemap | Pass (0) |
| Drafts / empty archives in sitemap | Pass (0; all 44 category/difficulty archives list recipes, every sitemap URL has a built page) |
| Batch URLs: self-referencing canonical, `lang="en-US"`, `og:image`, `twitter:image` | Pass (20/20 in dist; live spot-check on grilled kabobs confirms all four, plus `p:domain_verify` present) |

## 2. Schema spot check

| Check | Sheet Pan Lemon Pepper Thighs | Grilled Lemon Herb Kabobs |
|---|---|---|
| Recipe `datePublished` / `dateModified` = 2026-12-18 | Pass | Pass |
| `image`, `prepTime`, `cookTime`, `totalTime`, `recipeYield` | Pass (PT8M / PT22M / PT30M, 4 servings) | Pass (PT50M / PT12M / PT62M, 4 servings) |
| `recipeIngredient` / `recipeInstructions` | Pass (8 / 5) | Pass (12 / 6) |
| Fake `aggregateRating` | Pass (absent) | Pass (absent) |
| BreadcrumbList matches visible crumbs | Pass (Home > Chicken Recipes > Bake > title) | Pass (Home > Chicken Recipes > Main Dish > title) |
| FAQPage matches 3 visible FAQs | Pass (3/3 questions visible) | Pass (3/3 questions visible) |

Note: Recipe schema author name is "Izabela" (author page H1 reads "Izabela Jan").

## 3. Internal linking and live status

| Check | Result |
|---|---|
| 9 protected URLs live HTTP 200 | Pass (9/9) |
| `/disclosure/` live HTTP 200 | Pass |
| 20 Batch 1 + Batch 2 URLs live HTTP 200 | Pass (20/20, no retries needed) |
| Category counts: Sheet Pan 8, Air Fryer 11, Grilled 10, Fried 10 | Pass (archive pages and recipe data agree) |
| Broken internal links (dist crawl, JS template hrefs excluded) | Pass (0) |
| Orphan indexable pages (sitemap URLs with no inbound internal link) | Pass (0) |
| Heading level skips | Pass (0 pages) |
| Duplicate hero photos across 120 recipes | Pass (120 hero files, 120 unique hashes, 120 unique source URLs) |

## 4. GitHub

| Check | Result |
|---|---|
| HEAD pushed to origin/main | Pass (`e0180f0` = origin/main) |
| Working tree | One local modification: `dist.zip` (deploy artifact, not source) |

## Limits

Live status verified by curl for the 30 named URLs plus robots/sitemaps, not a full live crawl of all 173 sitemap URLs. Schema validated locally from built HTML, not Google Rich Results Test. Search Console itself not accessed.

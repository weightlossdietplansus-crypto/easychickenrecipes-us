# Easy Chicken Recipes US — Full Audit
Date: 2026-12-18. Scope: local repo `~/workspace/easychickenrecipes-us/` at commit 65a09cc, fresh `npm run build`, plus live sitemap fetch. Audit only, nothing fixed or deployed.

## Verdict
No critical defects. Site is in good shape. One medium SEO item needs deployment (sitemap fix already committed locally, live still old), plus picture repetition on homepage and a handful of weak dish-photo matches worth David's eye.

## Pictures (contact sheets viewed: contact-cards-1-50.jpg, contact-cards-51-100.jpg, contact-homepage.jpg)
- Inventory: 505 WebP files, 54.6 MB. 100 recipes x 5 crops (hero 1280x720, card 800x600, top 1200x800, pin 1000x1500, tile 600x600) = 500, plus izabela.webp, izabela-portrait.webp, izabela-breakfast.webp, fresh-chicken-ingredients.webp, one-pot-chicken-jambalaya-banner.webp. No missing crops, no wrong dimensions, no exact duplicate files, no near-duplicate card photos across different recipes (average-hash check).
- Branding/text: none found. No third-party logos or text overlays on any of the 100 card crops or homepage images. One trivial exception: embossed "PYREX" on the baking dish edge in Baked Teriyaki Chicken Drumsticks (#20), barely visible.
- Quality: consistently high, appetizing, well lit. Darkest frames: Air Fryer Chicken Thighs (#46), Crockpot Lemon Chicken (#55), Baked Chicken Thighs (#86, quite charred looking), Instant Pot Whole Chicken (#74). Acceptable, not broken.
- Hands visible (food-only rule is Cookin' Chicks, not set for this site, flagging for David): Crockpot Buffalo Chicken Dip (#14), Chicken Fajita Quesadillas (#32), Chicken Bacon Ranch Sliders (#34), Buffalo Chicken Dip with Blue Cheese (#40), Chicken Birria Tacos (#50), Buffalo Chicken Wraps (#75), BBQ Chicken Nachos (#87). No faces except Izabela author photos (intended).
- Weak dish-photo matches (photo plausible but named element not visible): Chicken Parmesan (#12, cheese-pull meatball/cutlet, no pasta or cutlet visible), Creamy Chicken Orzo (#24, shredded chicken, orzo not visible), Chicken Alfredo Stuffed Shells (#36, looks like tenders in sauce, shells not visible), Baked Chicken and Rice (#35, reads as meatballs/thighs in rice), Chicken Caesar Pasta Salad (#56, pasta barely visible), Creamy Chicken Potato Soup (#78, reads as cabbage soup), Air Fryer Hot Honey Wings (#67, red sauced wings, honey not evident). Rest match titles well.
- Homepage repetition (MEDIUM, taste): 61 img tags, 41 unique files, 59 recipe-photo references covering only 29 distinct recipes. Repeated across sections: Baked Chicken Tacos x4, Marry Me Chicken x4, Air Fryer Chicken Breast x4, Homemade Chicken Nuggets x4, Crockpot Buffalo Chicken Dip x4, Buffalo Wings x4, Tuscan x3 (hero + Latest card + 1), Cajun Alfredo x3, Chicken Parmesan x3, Slow Cooker White Chicken Chili x3, plus 2x for Broccoli Casserole, Pot Pie, Grilled Breast, Tenders. Different crops, so not identical files, but a scrolling visitor sees the same dishes many times. Tuscan duplicate banners are fixed; newsletter = fresh ingredients, One Pot = jambalaya, verified on sheet.
- Alt/dimensions: 2,320 img tags sitewide, 0 missing alt, 0 missing width/height. Recipe alt text is descriptive and unique per recipe (111 unique alt strings; repeats are the same card reused in archives).
- File sizes: largest single image 377 KB (baked-honey-mustard-chicken-thighs-pin.webp), top 15 all pin/top crops 223-377 KB. Reasonable; pins are not displayed on pages, only shared.

## Content
- 100 recipes, all complete: description, intro, equipment (1-4), grouped ingredients, 5-6 steps, notes, storage, exactly 3 FAQs each. No duplicate slugs/titles.
- Ingredients: 27 at 5 or fewer, 59 at 7 or fewer, 99 at 10 or fewer. One over promise: Chicken Birria Tacos, 12 ingredients (LOW, brand promise is 10 or less).
- Times: prep 5-30, cook 0-360 (Waldorf Salad and Buffalo Pinwheels cook 0, correct for no-cook). Longest total Crockpot Chicken Wild Rice Soup 6 hrs 15. Servings 4 (58), 6 (34), 8 (5), 10 (2), 12 (1).
- 165°F guidance: present in 80 recipes. Missing in 20, mostly cooked-chicken reuse dishes (dips, casseroles, salads, wraps, pizza, nachos): crockpot-buffalo-chicken-dip, chicken-pot-pie, chicken-noodle-casserole, bbq-chicken-quesadilla, chicken-tortilla-casserole, chicken-bacon-ranch-sliders, chicken-alfredo-stuffed-shells, buffalo-chicken-dip-with-blue-cheese, waldorf-chicken-salad, buffalo-chicken-mac-and-cheese, chicken-caesar-pasta-salad, chicken-divan, chicken-alfredo-crescent-ring, buffalo-chicken-wraps, chicken-tetrazzini, chicken-bacon-ranch-pasta-bake, bbq-chicken-nachos, chicken-margherita-pizza, cobb-salad, buffalo-chicken-pinwheels (LOW).
- Guardrails: check-copy 0 failures across 253 HTML files. No aggregateRating/reviewCount/ratingValue/calories/kcal/comment counts anywhere. No fake dates found in recipe data.
- Slug/title mismatch (LOW): slug teriyaki-chicken-thighs, title "Teriyaki Chicken and Broccoli".

## SEO
- MEDIUM: sitemap fix committed locally (65a09cc, filter excludes /print/) but NOT deployed. Live sitemap-0.xml fetched today: 252 URLs including 100 print pages. Local build: 152 page URLs, 0 print. Deploy fixes 100 "Submitted URL marked noindex" errors.
- Schema: all JSON-LD parses. Recipe x100, FAQPage x101 (100 recipes + pillar guide), BreadcrumbList x142, Person x101, WebSite+SearchAction x1, Organization x1. No invalid JSON.
- Canonicals + OG (title/description/type/locale en_US/url/image): present on all 153 non-print pages. Print pages (100, noindex) have neither, acceptable. No Twitter card tags (LOW).
- 404 page exists; its canonical points to /404/ (LOW, harmless).
- robots.txt: allow all, sitemap declared. ads.txt is a placeholder comment only (known, LOW until ads connected).
- Protected URLs all present in dist: /, /recipes/, /tuscan-chicken-and-orzo/, /recipe-category/oven-baked/, /recipe-difficulty/beginner/, /author/izabela/, /about-us/, /contact-us/, /terms-and-conditions/, /privacy-policy/.
- Internal links: no broken internal hrefs (153 apparent hits are one JS template literal `/${r.s}/` in search code, false positive).
- External links: pinterest.com x508 (share links), facebook.com x406, instagram.com x306, youtube.com x306, twitter.com x100. Social profile links still point to platform homepages, not real profiles (known, MEDIUM-LOW until David supplies URLs).

## Function
- Filters: /recipes/ has 100 cards + 7 selects (course/method/type/cut/cuisine/difficulty/ingredients). Data counts: course Dinners 82/Appetizers 10/Lunch 8; method (multi) 30-Min 42, Oven Baked 31, One Pot 24, Slow Cooker 13, Air Fryer 6, Fried 5, Grilled 5, Instant Pot 5, Sheet Pan 3; type Main 28, Soups/Skillet/Bake/Sandwiches 10 each, Pasta 8, Casseroles 7, Tacos 6, Wings 5, Salads 4, Dip 2; cut Breast 70, Thighs 17, Wings 5, Ground 4, Drumsticks 2, Whole 2 (thin cuts, LOW); cuisine American 53, Italian 17, Tex-Mex 8, Mexican 8, Asian 6, Japanese 3, Cajun 2, Greek 2, Mediterranean 1; difficulty Beginner 83, Intermediate 17, no Advanced archive.
- Recipe tools code present: servings scaler (data-qty), Copy Ingredients (clipboard), Cook Mode (wakeLock with fallback alert), copy link, print toggles (image/equipment/instruction images/notes/nutrition), print servings/text size.
- Search: header instant search over title+slug only (LOW: ingredient search will not match).
- Forms: newsletter + contact are mailto fallback to info@easychickenrecipes.us (known, ready-to-connect). Meal planner PDF exists (2.1 KB, very small, likely one page as intended).
- Ad slots: .adslot height 0 overflow hidden, collapse correctly unfilled.

## Design/CSS
- Container capped 1240px centered (.wrap, .headrow). Breakpoints at 1080/900/640/520 + print. aspect-ratio used 8x, object-fit 15x in global.css plus print template caps; global img height:auto fix in place.
- Yellow glow: recipe card/sidebar softened to #EAE6DC (verified earlier live). Remaining warm borders are homepage richness elements (hero search/chips/stats/effort/author/newsletter cards #f0dfba, card border #efe6d2, tile outlines) — intentional per mockup richness, flagging only so David knows they remain outside recipe pages.

## Build
- npm run build clean: 253 pages in ~3s. dist 62.6 MB (mostly images). Largest dist files are pin images above. Git clean except untracked dist.zip, live-screenshots/, qa-audit/.

## Defects by severity
- Critical: none. High: none.
- Medium: (1) sitemap fix not deployed, live sitemap includes 100 noindex print URLs. (2) Homepage photo repetition, 29 distinct recipes across 59 references.
- Medium-low: social links to platform homepages; forms mailto-only.
- Low: 7 weak dish-photo matches listed; hands in 7 photos; Pyrex emboss; Birria 12 ingredients; 20 recipes without 165°F; teriyaki slug/title mismatch; no Twitter cards; 404 canonical; search title-only; thin drumstick/whole cuts; dark frames x4.

## Honest limits
- Live site not browser-checked in this audit except sitemap fetch; visual live state relies on earlier browser verification. Contact sheets judge card crops at 320px; small text/branding below that resolution could be missed, though none seen. Photo-dish match is visual judgment. Function verified by code presence and data integrity, not by clicking through every filter/scaler combination live. Mobile verified by CSS breakpoints only, no 390px screenshots (browser could not resize; local Chromium unavailable).

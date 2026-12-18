# Recipe Deep Audit: All 100 Recipes

Date: 18 December 2026. Scope: `src/data/recipes.json` (100 recipes), checked against `src/data/site.js` count logic and `src/pages/[slug].astro` schema output. Read-only audit. No content was edited.

Method: scripted cross-checks over every recipe (ingredient lexicon of about 150 foods searched in intro, steps, tips, notes, storage and FAQ; listed-vs-used; inline step "uses" parsing and quantity reconciliation; quantity, unit, servings, time and temperature sanity; duplicate and repeated-sentence detection; banned-word and US-spelling scan; completeness and equipment checks), followed by manual review of every flag to separate true errors from serving suggestions, substitutions and false positives.

## Scorecard

| Result | Count |
|---|---|
| Recipes audited | 100 |
| Recipes fully clean (no warning or above) | 70 |
| Recipes with at least one warning | 30 |
| Critical errors | 0 |
| Warning groups | 7 |
| Recipes over 10 counted ingredients | 1 (`chicken-birria-tacos`, 12, kept authentic by David's decision) |

Headline: the salt/pepper problem that prompted this audit is fixed. Salt is now listed in 57 recipes, black pepper in 36, red pepper flakes in 8, and no recipe mentions salt, black pepper or red pepper flakes in its steps without listing them. What remains is smaller: a handful of unlisted cooking spray / olive oil mentions, 9 recipes tagged "30 Minutes or Less" whose total time is 32 to 40 minutes, and minor data quirks listed below. Nothing found makes a recipe uncookable.

## 1. Ingredients named in text but not listed

392 lexicon mentions were flagged by script; manual review classified them as:

| Class | Mentions | Verdict |
|---|---|---|
| Notes: optional additions, substitutions, serving ideas | 150 | Not errors. Example: "Blue cheese dressing can stand in for ranch" (`crockpot-buffalo-chicken-dip`). |
| FAQ: substitutions and serving ideas | 88 | Not errors. Example: half and half swaps, side dish ideas. |
| Intro: serving suggestions | 83 | Not errors. Example: "Serve over penne, rice, or mashed potatoes" (`marry-me-chicken`). |
| Steps: optional garnish, toppings, serving | 32 mentions, 21 recipes | Acceptable, optional improvements below. |
| Steps: core cooking use | 28 mentions, 25 recipes | Mostly water and false positives; 5 true gaps. |
| Storage: splash of milk/broth for reheating | 11 | Not errors. |

### True gaps (Warning, 5 recipes)

Staples used in a cooking step but not in the ingredient list. The recipe card note says staples are "listed for clarity", so these should be listed to match that promise:

| Recipe | Missing | Step quote |
|---|---|---|
| `buffalo-wings` | cooking spray | "Set a wire rack on a large baking sheet and spray the rack with cooking spray." |
| `garlic-parmesan-wings` | cooking spray | "Set a wire rack on a large baking sheet and spray the rack with cooking spray." |
| `chicken-noodle-casserole` | cooking spray | "A light spray of cooking spray helps the crumbs brown." |
| `air-fryer-chicken-nuggets` | cooking spray | "Arrange the nuggets in a single layer in the air fryer basket and spritz lightly with cooking spray." |
| `creamy-chicken-orzo` | olive oil | "Heat a drizzle of olive oil in a large skillet over medium high heat..." |

`baked-chicken-tacos` also mentions cooking spray in step 4 but hedged ("if you have it"), so it is optional rather than a gap.

### Water (Info, 16 recipes)

Pasta, noodle and shell recipes say "cook in salted water" and a few use a splash or slurry of water without listing water: `cajun-chicken-alfredo`, `chicken-noodle-casserole`, `chicken-stuffed-peppers`, `lemon-chicken-pasta`, `chicken-alfredo-stuffed-shells`, `chicken-birria-tacos`, `buffalo-chicken-mac-and-cheese`, `chicken-caesar-pasta-salad`, `chicken-stroganoff`, `chicken-tetrazzini`, `crockpot-sesame-chicken`, `chicken-bacon-ranch-pasta-bake`, `chicken-pozole-rojo`, `instant-pot-chicken-thighs`, `crockpot-orange-chicken`, `teriyaki-chicken-thighs`. Water is a declared non-counted staple and no cook needs it listed for pasta water; listing it only matters for strict consistency with the card note. The cornstarch-slurry recipes (`crockpot-sesame-chicken`, `instant-pot-chicken-thighs`, `crockpot-orange-chicken`) are the best candidates if David wants water listed.

### False positives cleared in manual review

"Buffalo sauce" in 4 recipes is the listed "buffalo wing sauce" (`buffalo-chicken-dip-with-blue-cheese`, `buffalo-chicken-mac-and-cheese`, `buffalo-chicken-wraps`, `buffalo-chicken-pinwheels`). "Cabbage" in `chicken-egg-roll-in-a-bowl` is the listed coleslaw mix. "Hot sauce" in `crockpot-sesame-chicken` step 4 means the hot sauce in the pan. "Rolls" in `chicken-cordon-bleu` and "without any flour" in `chicken-potato-soup` are not ingredients.

### Optional step garnishes not listed (Info, 21 recipes)

Toppings and serving extras named in steps with optional language, for example lime and cilantro in `slow-cooker-white-chicken-chili`, celery and tortilla chips in both buffalo dips, lemon squeeze in `tuscan-chicken-and-orzo`, parsley in `garlic-parmesan-wings`, dips in `air-fryer-chicken-nuggets`. These read as serving suggestions, not missing ingredients. Adding them as ", optional" items would make lists exhaustive but longer; David's call.

## 2. Listed ingredients never used in steps (Warning, 6)

| Recipe | Ingredient | Note |
|---|---|---|
| `greek-chicken-meatballs` | 0.5 tsp kosher salt | True omission: step 2 mixes everything else and never mentions the salt. Add salt to step 2 text and its "uses". |
| `garlic-parmesan-wings` | red pepper flakes, optional | Listed optional, never mentioned in steps or notes. |
| `grilled-honey-lime-chicken` | red pepper flakes, optional | Same. |
| `air-fryer-hot-honey-chicken-wings` | red pepper flakes, optional | Same. |
| `crockpot-sesame-chicken` | red pepper flakes, optional | Same. |
| `crockpot-orange-chicken` | red pepper flakes, optional | Same. |

The 5 optional-flakes entries were added by the pantry fix because flakes appeared in notes or FAQ; they are harmless but a cook following only the steps would never use them. Either mention them in a step ("add the red pepper flakes if you like heat") or drop the entries.

All other listed ingredients in all 100 recipes are used in the steps.

## 3. Inline step "uses" accuracy

Pass with one minor omission. Every "uses" entry parses and matches an ingredient group item after allowing for generic names ("3 cups chicken" for cooked shredded chicken, "buffalo sauce" for buffalo wing sauce). Quantity reconciliation (sum of "uses" per ingredient vs listed quantity, same unit) matches everywhere except:

- `chicken-tetrazzini`: Parmesan listed 0.5 cup, "uses" total 0.25 cup. Step 4 text says "half the Parmesan" but its "uses" omits it; only the topping 0.25 cup is listed in step 5. Fix: add "0.25 cup Parmesan" to step 4 uses.
- Three "uses" entries have no quantity: "cooking spray" (`air-fryer-chicken-tenders`), "foil" (`baked-chicken-and-rice`, equipment, not food), "juice of half a lemon" (`lemon-pepper-wings`). Harmless display text; the scaler ignores them.

## 4. Quantities, units, servings, times, temperatures

- Quantities: all numeric and positive except 9 intentional nulls: 8 "pinch" red pepper flakes entries (`marry-me-chicken`, `honey-garlic-chicken-breasts`, `garlic-parmesan-wings`, `grilled-honey-lime-chicken`, `creamy-cilantro-lime-chicken`, `air-fryer-hot-honey-chicken-wings`, `crockpot-sesame-chicken`, `crockpot-orange-chicken`) and cooking spray in `air-fryer-chicken-tenders`. The template renders null qty as blank and the scaler skips it, so display is "pinch red pepper flakes, optional", which reads fine. No zero or negative quantities, no metric units, no implausible amounts (no tsp over 12, tbsp over 16, cups over 8, lb over 6).
- Units are US throughout: cup/cups, tsp, tbsp, lb, oz, cloves, cans with oz sizes, slices, stalks. Count items (eggs, tortillas, green onions) carry numeric qty with a size or no unit, scaler-friendly.
- Servings: 4 (58 recipes), 6 (34), 8 (5), 10 (2), 12 (1). Chicken weight per serving is in a sane range everywhere checked.
- Prep 5 to 30 minutes, cook 0 to 360 minutes. Slow cooker, air fryer and Instant Pot cook times are plausible for their methods.
- Warning, "30 Minutes or Less" tag vs total time (9 recipes): `marry-me-chicken` 35, `chicken-tinga-tacos` 35, `chicken-fajita-quesadillas` 35, `buffalo-chicken-dip-with-blue-cheese` 35, `chicken-taco-soup` 40, `air-fryer-chicken-thighs` 32, `chicken-potato-soup` 40, `air-fryer-garlic-parmesan-wings` 32, `baked-lemon-chicken` 35. These appear in the 30-minute archive and mega-menu while their cards show totals over 30. Fix: remove the method tag from these 9, or trim prep/cook times only if the recipe truly supports it. Do not just edit times to fit.
- Two no-cook recipes have cook = 0: `waldorf-chicken-salad` (prep 20) and `buffalo-chicken-pinwheels` (prep 15). Correct for the dishes, but schema outputs `cookTime: PT0M` and cards show "0 mins" cook time. Consider hiding a zero cook time in the template.
- Temperatures: every oven, air fryer, grill, sheet pan and fried recipe states a °F temperature, all in a plausible 165 to 550 range, and 165°F chicken safety guidance is present in 100 of 100 recipes.

## 5. Ingredient count badge logic

Pass. `ingCount` in `src/data/site.js` excludes salt, black pepper, oils, cooking spray, water and ", optional" extras, matching the recipe card note, and is used consistently for cards, filters, archives and homepage stats.

Distribution after the pantry fix: 33 recipes at 5 or fewer counted ingredients, 70 at 7 or fewer, 99 at 10 or fewer, average 6.53. Only `chicken-birria-tacos` is over 10, at 12 counted of 12 listed, which David approved keeping authentic. Note the badge counts are lower than raw list lengths because staples are excluded; that is the stated rule, applied uniformly.

## 6. Duplicates, repetition, banned words, US spelling

- No duplicate titles, descriptions, intros or slugs across the 100 recipes.
- One repeated sentence within a recipe: `chicken-tetrazzini` description and metaDescription are the same sentence ("Tender chicken and spaghetti baked in a creamy mushroom sauce under a golden, cheesy crumb topping."). Minor; make the meta distinct like Marry Me Chicken was fixed.
- Two sentences repeat across 20 cooked-chicken recipes: the 165°F fresh-chicken note and "Leftover cooked chicken just needs reheating until steaming hot." That is intentional safety boilerplate from the pantry fix, not a defect, but it is the only templated copy in the set.
- No banned AI words, no em or en dashes, no double hyphens, no Lorem Ipsum, placeholders, fake ratings, fake review counts or UI emojis in recipe data. Copy guardrail script passes on the built site.
- US spelling clean: no flavour, favourite, coriander, single or double cream, organise, aubergine, courgette or similar hits. "Grill pan" appears in 4 recipes as equipment, which is normal US usage.

## 7. Equipment, storage, FAQ consistency

- Equipment matches method in all 100 recipes. The one script flag, `bbq-chicken-nachos` Sheet Pan with "Rimmed baking sheet", is correct equipment.
- Every recipe has intro, equipment, grouped ingredients, 5 or 6 steps with tips where relevant, notes, storage and exactly 3 FAQs. Intro length minimum 48 words; no thin recipes.
- Storage: most recipes say refrigerate or fridge with a day count. Warning, 7 recipes give a keep time without saying fridge or refrigerate, which a new cook could misread: `bbq-chicken-quesadilla`, `chicken-fajita-quesadillas`, `chicken-piccata`, `air-fryer-chicken-thighs`, `chicken-enchilada-skillet`, `buffalo-chicken-wraps`, `bbq-chicken-nachos`. Fix: add "in the fridge" to each storage line. `buffalo-chicken-wraps` storage also gives no keep duration at all.
- FAQ answers are consistent with their recipes: no FAQ temperature contradicts the 165°F guidance, substitutions are sane (half and half for cream, thighs for breasts with timing notes, corn vs flour tortillas with handling notes), and serving suggestions match the dish.

## 8. Schema data completeness

Pass. All 100 recipes carry every field the Recipe JSON-LD in `src/pages/[slug].astro` outputs: title, description, image crops, author, datePublished and dateModified (2026-12-18), prep, cook, total (prep plus cook), yield, category, cuisine, ingredients and instructions. No aggregateRating or review data exists to leak into schema. The only schema-adjacent quirks are the two `cookTime: PT0M` no-cook recipes noted above and null-qty pinch items rendering as "pinch red pepper flakes, optional" in recipeIngredient, which is valid text.

## Priority fix list

1. Remove "30 Minutes or Less" from the 9 recipes listed in section 4 (or genuinely shorten them). Trust and archive accuracy.
2. List cooking spray in `buffalo-wings`, `garlic-parmesan-wings`, `chicken-noodle-casserole`, `air-fryer-chicken-nuggets`, and olive oil in `creamy-chicken-orzo`, so lists match the card note. Staples do not affect counts.
3. Add the salt to step 2 of `greek-chicken-meatballs`; either use or remove the 5 unused optional red pepper flakes entries.
4. Add "in the fridge" (and a duration for `buffalo-chicken-wraps`) to the 7 storage lines in section 7.
5. Add "0.25 cup Parmesan" to step 4 uses in `chicken-tetrazzini`; make its meta description distinct from its description.
6. Optional: hide zero cook time on `waldorf-chicken-salad` and `buffalo-chicken-pinwheels`; list water in the 3 cornstarch-slurry recipes; add optional garnishes as ", optional" items if exhaustive lists are wanted.

## Honest limits

Culinary plausibility was judged from text, quantities and times, not test-cooking. The lexicon covers about 150 common foods plus every ingredient name used on the site; a very unusual ingredient named only in prose could escape the script, though manual review of all flags found no such case. Live pages were not re-crawled for this audit; data and templates were audited at source, which is what generates the live pages.

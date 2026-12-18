# Easy Chicken Recipes (.us)

Astro static site for https://easychickenrecipes.us/ — 100 original chicken recipes,
photos reused from David's easychickenrecipes.com and recropped per placement
(hero 16:9, card 4:3, recipe top 3:2, pin 1000x1500, tile square).

## Build
npm install
npm run build   # outputs dist/, 253 pages
node scripts/check-copy.mjs

## Deploy (CloudPanel)
Upload contents of dist/ to htdocs/easychickenrecipes.us/ as a Static HTML site,
enable Let's Encrypt SSL, clean trailing-slash URLs are native to the build
(each route is a folder with index.html), 404.html included.
Cache headers suggestion for Nginx vhost:
  location ~* \.(webp|jpg|png|svg|css|js|woff2)$ { expires 30d; add_header Cache-Control "public, immutable"; }

## Notes
- Forms are ready-to-connect: newsletter and contact use mailto fallback to
  info@easychickenrecipes.us until a provider is connected.
- Meal planner lead magnet: public/meal-planner.pdf
- Recipes data: src/data/recipes.json (source chunks in data-src/)
- Social links in header/footer point to platform homepages; replace with real profiles.

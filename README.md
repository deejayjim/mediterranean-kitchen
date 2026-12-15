# Deonte’s Mediterranean Kitchen

A static GitHub Pages cookbook with 12 weekly menus and 84 days. Edit the approved meal schedule, ingredient nutrition assumptions, recipe instructions and grocery catalog in `scripts/cookbook-source.json`. The build balances portions for each day, renders linked recipe servings with Schema.org Recipe markup, and totals the same ingredient amounts for the weekly market.

Run `node scripts/build-cookbook.cjs` to regenerate the site or `node scripts/build-cookbook.cjs --check` to check the generated files. The site requires no server-side code. Grocery checkbox state is stored in the browser. Shelf-stable carryover assumes an empty pantry at Week 1 and purchases made as listed. Product prices are snapshots and do not include optional shakes, taxes, delivery or local inventory.

# Deonte’s Mediterranean Kitchen

A static GitHub Pages cookbook with 12 weekly menus and 84 days. Edit the approved meal schedule, ingredient nutrition assumptions, recipe instructions and grocery catalog in `scripts/cookbook-source.json`. The build balances portions for each day, renders linked recipe servings with Schema.org Recipe markup, and totals the same ingredient amounts for the weekly market.

Run `node scripts/build-cookbook.cjs` to regenerate the site or `node scripts/build-cookbook.cjs --check` to check the generated files. The site requires no server-side code. Grocery checkbox state is stored in the browser. Shelf-stable carryover assumes an empty pantry at Week 1 and purchases made as listed. Product prices are snapshots and do not include optional shakes, taxes, delivery or local inventory.

## Verification and estimates

Food images are AI-generated illustrations of the listed recipes. The nutrition source file links H-E-B labels used for 16 gram-based packaged foods, the bottled shake label, and USDA FoodData Central for raw boneless skinless chicken breast. Other ingredients retain reference estimates. Food calories are estimated from macros and the shake uses its 160 calorie label. Nutrition is not independently verified for every ingredient.

Public H-E-B prices are reference snapshots, generally from Victoria H-E-B plus!. Austin Tech Ridge prices and stock were not confirmed. Yield assumptions for variable-weight products and drained ingredients remain estimates. Opening inventory and optional shake choices are browser-local. Opening inventory applies from Week 1, including to later weeks.

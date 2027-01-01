# Breakfast & Brunch Cookbook

*Working title.*

## Chapters

1. [Low & No Carb](chapters/01-low-and-no-carb.md)
2. [Cheap Eats](chapters/02-cheap-eats.md)
3. [High Protein](chapters/03-high-protein.md)
4. [Meal Prep](chapters/04-meal-prep.md)
5. [High Fiber](chapters/05-high-fiber.md)
6. [Mix & Match](chapters/06-mix-and-match.md)

## Interactive version

Open `index.html` in a browser. Pick one or more needs and it shows only the recipes that meet all of them.
Add ingredients you have on hand to find recipes that use them up. If none uses them all, it shows the ones that use the most.

## Editing

The chapter files are the source. To add or change a recipe:

1. Edit the chapter file.
2. Add or update the recipe's ingredient weights in `build.py`. Mark it there if it is cheap or meal prep.
3. Run `python3 build.py`. This refreshes the nutrition line under each recipe and rebuilds `index.html`.

Low carb, high protein and high fiber are assigned from the calculated numbers:

| Need | Rule per serving |
|---|---|
| Low carb | 10 g net carbs or less (total carbs minus fiber) |
| High protein | 30 g protein or more |
| High fiber | 8 g fiber or more |

Nutrition figures are estimates from typical ingredient values and will shift with brands and portions.
Recipes are drafts and have not been kitchen-tested yet.

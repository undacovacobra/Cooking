# Breakfast & Brunch Cookbook

*Working title.*

## Chapters

1. [Low & No Carb](chapters/01-low-and-no-carb.md)
2. [Cheap Eats](chapters/02-cheap-eats.md)
3. [High Protein](chapters/03-high-protein.md)
4. [Meal Prep](chapters/04-meal-prep.md)
5. [High Fiber](chapters/05-high-fiber.md)
6. [Mix & Match](chapters/06-mix-and-match.md)
7. [The Classics](chapters/07-the-classics.md)
8. [Inspired by First Watch](chapters/08-inspired-by-first-watch.md)

## Interactive version

The website and installable app live in `public/`. Pick one or more needs and it shows only the recipes that meet all of them.
Add ingredients you have on hand to find recipes that use them up. If none uses them all, it shows the ones that use the most.
Choose allergies to avoid, or open a recipe and tap any ingredient to swap it. Nutrition updates with each swap.
Filter by time or by level, from 1 to 10. Sort by popularity, name, time, level, calories or any macro, in either direction.

## Cook with only what I have

Pick ingredients and get at least five things to make with nothing else but water. It works by fixed rules, with no AI and no internet lookups: cookbook recipes that fit come first, then simple dishes from `ideas.js`. `pantry.txt` lists the foods. Run `node test_ideas.js` after changing either one.

## Favorites

Tap the heart on any recipe or simple dish, then open Favorites in the top menu. On the Claude page they are saved to the signed-in person's private storage, so they follow that person between devices. Anywhere else, including Vercel, they are stored on the device.

## Hosting

Vercel serves `public/` as it is, with no build step. With the repository connected to a Vercel project, every push to the production branch goes live. Installed apps check for a new version when opened and refresh themselves. The last version also works offline.

## Photos

Every recipe has a photo of a similar dish, listed with its photographer and source in `photos.json`. They come from the Open Images dataset and are marked CC BY 2.0, so keep the credits. To use your own photo, replace the file in `public/photos/` and update its entry.

## Editing

The chapter files are the source. To add or change a recipe:

1. Edit the chapter file.
2. Add or update the recipe's ingredient weights in `build.py`. Mark it there if it is cheap or meal prep.
3. Every ingredient needs a matching block in `swaps.txt`, which holds the substitutions and allergens. The build stops if one is missing.
4. Run `python3 build.py`. This refreshes the nutrition line under each recipe and rebuilds `public/index.html`.

Low carb, high protein and high fiber are assigned from the calculated numbers:

| Need | Rule per serving |
|---|---|
| Low carb | 10 g net carbs or less (total carbs minus fiber) |
| High protein | 30 g protein or more |
| High fiber | 8 g fiber or more |

Each recipe has a level from 1 (up and eating in minutes) to 10 (an hour or more). `build.py` works it out from the time, the Easy, Medium or Challenging technique rating written after the time in each recipe, and whether it has to chill or sit overnight.

Popularity is an editorial ranking (`POPULARITY` in `build.py`), based on national food polls and which dishes recur on reader-favorite lists. It is not a measured count.

Nutrition figures are estimates from typical ingredient values and will shift with brands and portions.
Recipes are drafts and have not been kitchen-tested yet.

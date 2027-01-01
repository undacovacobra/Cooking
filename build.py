#!/usr/bin/env python3
"""Calculate nutrition, tag recipes, and build index.html from the chapter files."""
import glob, html, itertools, json, re
from pathlib import Path

ROOT = Path(__file__).parent
NEEDS = {"low": "Low carb", "cheap": "Cheap", "protein": "High protein",
         "prep": "Meal prep", "fiber": "High fiber"}

# Approximate grams per 100 g: total carbs, protein, fiber.
# Fats, spices and other near-zero ingredients are left out.
FOOD = {
 "egg":(.7,12.6,0),"sirloin":(0,21,0),"salmon":(0,18.3,0),"cream cheese":(5.5,6.2,0),
 "cucumber":(3.6,.7,.5),"avocado":(8.5,2,6.7),"almond flour":(20,21,11),"mushroom":(3.3,3.1,1),
 "spinach":(3.6,2.9,2.2),"cream":(2.8,2.8,0),"gruyere":(.4,29.8,0),"oats":(67,13,10),
 "milk":(4.8,3.3,0),"almond milk":(.6,.5,.3),"banana":(23,1.1,2.6),"peanut butter":(22,24,5),
 "potato":(17.5,2,2.1),"onion":(9.3,1.1,1.7),"black beans":(18,6.5,7),"white beans":(18,6.5,5.5),
 "chickpeas":(22,7,6.4),"corn tortilla":(45,5.7,6.3),"salsa":(6.6,1.5,1.9),"cheddar":(3,23,0),
 "sugar":(100,0,0),"bread":(49,9,2.7),"whole-grain bread":(43,12.5,6),"turkey sausage":(1,16,0),
 "cottage cheese":(3.4,11,0),"greek yogurt":(3.6,10.2,0),"hemp":(8.7,31.6,4),"almonds":(21.5,21,12.5),
 "berries":(12,1,4),"honey":(82,0,0),"chicken":(0,22.5,0),"bell pepper":(6,1,2.1),
 "pork sausage":(1,15,0),"flour tortilla":(50,8,3),"yogurt":(5,4,0),"chia":(42,16.5,34.4),
 "maple":(67,0,0),"sweet potato":(20,1.6,3),"chicken sausage":(3,16,0),"raspberries":(12,1.2,6.5),
 "crushed tomato":(7.3,1.6,1.9),"bran":(64.5,15.5,43),"whole wheat flour":(72,13,10.7),
 "pear":(15,.4,3.1),"turkey":(0,19,0),"cabbage":(5.8,1.3,2.5),"carrot":(9.6,.9,2.8),
 "flax":(29,18,27),"broccoli":(5,2.8,3),"lentils":(63,24.6,10.7),"tuna":(0,22,0),"bacon":(2,37,0),
}

# title: (servings, other needs, grams in the whole recipe)
RECIPES = {
 "Steak and Eggs with Herb Butter":(2,"",{"sirloin":340,"egg":200}),
 "Smoked Salmon Brunch Plate":(2,"",{"egg":200,"salmon":170,"cream cheese":57,"cucumber":200,"avocado":75}),
 "Cream Cheese Pancakes":(2,"",{"cream cheese":113,"egg":200,"almond flour":28}),
 "Mushroom, Spinach and Gruyère Frittata":(4,"",{"mushroom":227,"spinach":120,"egg":400,"cream":60,"gruyere":81}),
 "Peanut Butter Banana Oatmeal":(2,"cheap",{"oats":80,"banana":118,"peanut butter":32}),
 "Potato, Onion and Egg Skillet":(4,"cheap",{"potato":680,"onion":150,"egg":400}),
 "Black Bean Breakfast Tacos":(4,"cheap",{"black beans":255,"egg":300,"corn tortilla":200,"salsa":120,"cheddar":40}),
 "Stale-Bread French Toast":(4,"cheap",{"egg":200,"milk":244,"sugar":12,"bread":240}),
 "Cottage Cheese Scramble with Turkey Sausage":(2,"",{"turkey sausage":170,"egg":300,"cottage cheese":113}),
 "Loaded Greek Yogurt Bowl":(1,"",{"greek yogurt":227,"hemp":20,"almonds":12,"berries":74,"honey":7}),
 "Blender Cottage Cheese Pancakes":(2,"",{"cottage cheese":226,"egg":200,"oats":80}),
 "Chicken Breakfast Hash":(4,"",{"potato":454,"chicken":567,"bell pepper":120,"onion":110,"egg":200}),
 "Veggie and Cheddar Egg Muffins":(6,"cheap prep",{"egg":500,"milk":122,"bell pepper":120,"spinach":30,"cheddar":113}),
 "Freezer Breakfast Burritos":(8,"cheap prep",{"pork sausage":454,"egg":500,"black beans":255,"cheddar":170,"salsa":120,"flour tortilla":560}),
 "Overnight Oats, Four Ways":(4,"cheap prep",{"oats":160,"milk":488,"yogurt":245,"chia":48,"maple":27,"berries":37,"peanut butter":16,"sugar":13}),
 "Sheet-Pan Sausage and Sweet Potato":(4,"prep",{"sweet potato":680,"bell pepper":240,"onion":150,"chicken sausage":340}),
 "Raspberry Chia Pudding":(2,"",{"milk":366,"chia":72,"maple":13,"raspberries":123}),
 "White Bean and Avocado Toast":(2,"",{"white beans":255,"whole-grain bread":80,"avocado":150}),
 "Chickpea Shakshuka":(4,"cheap",{"onion":110,"bell pepper":120,"crushed tomato":794,"chickpeas":255,"egg":300}),
 "Pear Bran Muffins":(6,"prep",{"bran":87,"milk":245,"egg":50,"sugar":105,"whole wheat flour":120,"pear":200}),
 "Egg Roll Breakfast Bowls":(4,"cheap prep",{"turkey":680,"cabbage":794,"carrot":60,"flax":56}),
 "No-Oat Seed Porridge Jars":(4,"prep",{"chia":96,"flax":56,"hemp":80,"almond milk":840,"raspberries":62}),
 "Salmon and Egg Stuffed Avocados":(2,"",{"egg":200,"avocado":300,"salmon":227}),
 "Turkey and Black Bean Breakfast Bowls":(4,"cheap prep",{"turkey":454,"onion":110,"bell pepper":120,"black beans":510,"salsa":120,"egg":200}),
 "Broccoli Cheddar Cottage Egg Bake":(4,"cheap prep",{"broccoli":340,"egg":600,"cottage cheese":452,"cheddar":113}),
 "Tuna and White Bean Toast":(2,"cheap",{"tuna":226,"white beans":255,"onion":25,"whole-grain bread":160}),
 "Spiced Lentils with Eggs":(4,"cheap prep",{"onion":110,"carrot":120,"lentils":288,"egg":400}),
 "Raspberry Crunch Protein Bowl":(1,"",{"greek yogurt":227,"chia":24,"hemp":20,"raspberries":123}),
 "Bacon, Cabbage and Egg Skillet":(2,"cheap",{"bacon":32,"cabbage":227,"egg":200}),
}
CHAPTER_NEED = {1:"low",2:"cheap",3:"protein",4:"prep",5:"fiber"}


def inline(text):
    text = html.escape(text, quote=False)
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    return re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)


def render(md):
    out = []
    for block in re.split(r"\n\s*\n", md.strip()):
        lines = block.splitlines()
        if lines[0].startswith("- "):
            out.append("<ul>" + "".join(f"<li>{inline(l[2:])}</li>" for l in lines) + "</ul>")
        elif re.match(r"\d+\. ", lines[0]):
            out.append("<ol>" + "".join(f"<li>{inline(l.split('. ',1)[1])}</li>" for l in lines) + "</ol>")
        else:
            out.append("<p>" + "<br>".join(map(inline, lines)) + "</p>")
    return "".join(out)


recipes = []
for path in sorted(glob.glob(str(ROOT / "chapters/*.md"))):
    source = Path(path).read_text()
    number, chapter = re.match(r"# Chapter (\d+): (.+)", source).groups()
    head, sep, rest = source.partition("\n---\n")
    sections = re.split(r"(?m)^## ", rest)
    for i, section in enumerate(sections[1:], 1):
        title, body = section.split("\n", 1)
        servings, extra, grams = RECIPES[title]
        carbs, protein, fiber = (sum(g * FOOD[f][k] for f, g in grams.items()) / 100 / servings for k in range(3))
        net = carbs - fiber
        tags = set(extra.split())
        tags |= {t for t, ok in (("low", net <= 10), ("protein", protein >= 30), ("fiber", fiber >= 8)) if ok}
        need = CHAPTER_NEED.get(int(number))
        assert need in tags if need else len(tags) >= 2, f"{title} breaks its chapter rule: {net:.1f} net, {protein:.1f} protein, {fiber:.1f} fiber"
        tags = [t for t in NEEDS if t in tags]
        body = re.sub(r"(?m)^\*Per serving:.*\n\n?", "", body)
        meta, details = re.match(r"\s*\*\*(.+?)\*\*\n+(.*)", body, re.S).groups()
        n = dict(net=round(net), protein=round(protein), fiber=round(fiber))
        line = (f"*Per serving: about {n['net']} g net carbs, {n['protein']} g protein, {n['fiber']} g fiber. "
                f"Fits: {', '.join(NEEDS[t] for t in tags)}.*")
        sections[i] = f"{title}\n\n**{meta}**\n\n{line}\n\n{details.rstrip()}\n\n"
        recipes.append(dict(title=title, chapter=chapter, meta=meta.split(" | "), tags=tags, **n, body=render(details)))
    Path(path).write_text((head + sep + "## ".join(sections)).rstrip() + "\n")

missing = set(RECIPES) - {r["title"] for r in recipes}
assert not missing, f"No chapter entry for {missing}"
for size in range(1, len(NEEDS) + 1):
    for combo in itertools.combinations(NEEDS, size):
        hits = sum(set(combo) <= set(r["tags"]) for r in recipes)
        print(f"{hits:3}  {' + '.join(combo)}")
        assert hits, f"No recipe for {combo}"

data = json.dumps(recipes, ensure_ascii=False).replace("<", "\\u003c")
(ROOT / "index.html").write_text((ROOT / "template.html").read_text().replace("/*RECIPES*/[]", data))
print(len(recipes), "recipes")

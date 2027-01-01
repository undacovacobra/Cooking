#!/usr/bin/env python3
"""Calculate nutrition, tag recipes, and build public/index.html from the chapter files."""
import glob, hashlib, html, itertools, json, re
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
 "egg yolk":(3.6,16,0),"english muffin":(46,9,2.7),"challah":(50,9.5,2.3),
 "ricotta":(5,9,0),"granola":(60,11,7),"condensed milk":(54,8,0),"gingersnap":(77,5.6,2.2),"soft cheese":(1.3,22.5,0),
 "pumpkin":(8,1.1,2.9),"strawberries":(7.7,.7,2),"peach":(9.5,.9,1.5),
 # Used only by substitutions
 "plant egg":(2,11,0),"tofu":(3,13,1.5),"silken tofu":(2.5,5.5,.2),"chickpea flour":(58,22,11),
 "cooked chicken":(0,31,0),"applesauce":(11,.2,1.1),"pork":(0,21,0),"beef":(0,20,0),"ham":(2,18,0),
 "smoked turkey":(2,18,0),"trout":(0,21,0),"df cream cheese":(7,3,1),"df yogurt":(5,4,.5),
 "soy milk":(2,3,.4),"oat milk":(6.6,1.2,.8),"pea milk":(1,3.3,0),"hemp milk":(.5,1.2,0),
 "df cheese":(20,1,1),"nutritional yeast":(36,50,20),"sunflower":(21,20,8.6),"almond butter":(19,21,10),
 "tahini":(21,17,9),"coconut flour":(60,18,38),"pepitas":(11,30,6),"quinoa flakes":(64,14,7),
 "lettuce":(2.9,1.4,1.3),"gf bread":(48,5,4),"rice":(28,2.7,.4),"low-carb tortilla":(45,12,30),
 "polenta":(15,1.6,1),"rice bran":(50,13,21),"oat bran":(66,17,15),"gf flour":(80,5,3),"oat flour":(66,14.7,6.5),
 "white flour":(76,10,2.7),"cooked lentils":(20,9,7.9),"hummus":(14,8,6),"peas":(14,5,5),"squash":(11.7,1,2),
 "cauliflower":(5,1.9,2),"turnip":(6.4,.9,1.8),"zucchini":(3.1,1.2,1),"kale":(4.4,2.9,4.1),"bok choy":(2.2,1.5,1),
 "brussels":(9,3.4,3.8),"parsnip":(18,1.2,4.9),"celery":(3,.7,1.6),"radish":(3.4,.7,1.6),"fennel":(7.3,1.2,3.1),
 "blackberries":(9.6,1.4,5.3),"blueberries":(14.5,.7,2.4),"apple":(14,.3,2.4),
}

ALLERGENS = {"egg":"Egg","milk":"Milk","wheat":"Wheat or gluten","soy":"Soy","peanut":"Peanut",
             "treenut":"Tree nuts","fish":"Fish","sesame":"Sesame"}
# What the eggs do in each recipe decides what can replace them. Default: whole.
EGG_ROLE = {
 "Cream Cheese Pancakes":"pancake","Blender Cottage Cheese Pancakes":"pancake","Stale-Bread French Toast":"custard",
 "Blueberry Bran Muffins":"muffin","Mushroom, Spinach and Gruyère Frittata":"base","Black Bean Breakfast Tacos":"base",
 "Cottage Cheese Scramble with Turkey Sausage":"base","Veggie and Cheddar Egg Muffins":"base",
 "Freezer Breakfast Burritos":"base","Broccoli Cheddar Cottage Egg Bake":"base",
 "Crustless Ham and Cheese Quiche":"base","Sausage and Hash Brown Breakfast Casserole":"base","Bacon and Gruyère Egg Bites":"base",
 "Denver Omelet":"base","Soft Scrambled Eggs, Bacon and Toast":"base","Overnight French Toast Casserole":"custard",
 "Fluffy Buttermilk Pancakes":"pancake","Lemon Ricotta Pancakes":"pancake","Spiced Pumpkin Pancakes":"pancake",
 "Chicken Sausage and Avocado Breakfast Tacos":"base","Strawberry Tres Leches French Toast":"custard","Crisp Belgian Waffles":"pancake",
}

# title: (servings, other needs, grams in the whole recipe)
RECIPES = {
 "Steak and Eggs with Herb Butter":(2,"",{"sirloin":340,"egg":200}),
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
 "Raspberry Chia Pudding":(2,"",{"milk":366,"chia":72,"maple":13,"raspberries":123}),
 "Chickpea Shakshuka":(4,"cheap",{"onion":110,"bell pepper":120,"crushed tomato":794,"chickpeas":255,"egg":300}),
 "Egg Roll Breakfast Bowls":(4,"cheap prep",{"turkey":680,"cabbage":794,"carrot":60,"flax":56}),
 "No-Oat Seed Porridge Jars":(4,"prep",{"chia":96,"flax":56,"hemp":80,"almond milk":840,"raspberries":62}),
 "Salmon and Egg Stuffed Avocados":(2,"",{"egg":200,"avocado":300,"salmon":227}),
 "Turkey and Black Bean Breakfast Bowls":(4,"cheap prep",{"turkey":454,"onion":110,"bell pepper":120,"black beans":510,"salsa":120,"egg":200}),
 "Broccoli Cheddar Cottage Egg Bake":(4,"cheap prep",{"broccoli":340,"egg":600,"cottage cheese":452,"cheddar":113}),
 "Crustless Ham and Cheese Quiche":(6,"cheap prep",{"egg":400,"cream":242,"ham":200,"cheddar":170}),
 "Sausage and Hash Brown Breakfast Casserole":(8,"cheap prep",{"pork sausage":454,"onion":110,"potato":567,"cheddar":226,"egg":500,"milk":244}),
 "Bacon and Gruyère Egg Bites":(6,"prep",{"bacon":48,"egg":400,"cottage cheese":226,"gruyere":108}),
 "Avocado Toast with Eggs":(2,"",{"whole-grain bread":160,"avocado":150,"egg":200}),
 "Blueberry Bran Muffins":(6,"prep",{"bran":87,"milk":245,"egg":50,"sugar":105,"whole wheat flour":120,"blueberries":148}),
 "Huevos Rancheros":(2,"cheap",{"black beans":255,"salsa":240,"corn tortilla":100,"egg":200,"cheddar":57}),
 "Denver Omelet":(1,"cheap",{"bell pepper":30,"onion":18,"ham":50,"egg":150,"cheddar":28}),
 "Fluffy Buttermilk Pancakes":(4,"cheap",{"white flour":240,"sugar":25,"milk":490,"egg":100}),
 "Crisp Belgian Waffles":(4,"cheap",{"white flour":240,"sugar":25,"egg":100,"milk":427}),
 "Eggs Benedict with Blender Hollandaise":(2,"",{"egg yolk":51,"ham":113,"english muffin":114,"egg":200}),
 "Biscuits and Sausage Gravy":(6,"cheap",{"white flour":[300,40],"milk":[245,732],"pork sausage":454}),
 "Overnight French Toast Casserole":(8,"prep",{"challah":454,"egg":400,"milk":488,"cream":120,"sugar":105}),
 "Soft Scrambled Eggs, Bacon and Toast":(2,"cheap",{"bacon":48,"egg":300,"bread":160}),
 "Sweet and Spicy Glazed Bacon":(4,"",{"bacon":96,"sugar":55,"maple":20}),
 "Lemon Ricotta Pancakes":(4,"",{"white flour":180,"sugar":25,"ricotta":246,"milk":244,"egg":150,"strawberries":166}),
 "Chicken Sausage and Avocado Breakfast Tacos":(2,"",{"chicken sausage":170,"egg":200,"corn tortilla":100,"cheddar":57,"avocado":75,"salsa":120}),
 "Chia Superfood Bowl":(2,"",{"chia":48,"milk":244,"banana":118,"berries":148,"granola":60,"almond butter":32}),
 "Farmhouse Bacon and Avocado Hash":(4,"",{"bacon":48,"potato":680,"onion":110,"cheddar":113,"egg":400,"avocado":150}),
 "Strawberry Tres Leches French Toast":(4,"",{"strawberries":332,"sugar":12,"egg":200,"milk":122,"cream":120,"condensed milk":153,"challah":400,"gingersnap":30}),
 "Hot Honey Breakfast Sandwich":(2,"",{"bacon":32,"pork sausage":113,"egg":100,"soft cheese":42,"challah":120,"honey":21}),
 "Spiced Pumpkin Pancakes":(4,"cheap",{"white flour":180,"sugar":40,"pumpkin":245,"milk":305,"egg":100}),
 "Mushroom, Bacon and Brie Hash":(4,"",{"bacon":48,"potato":680,"onion":150,"mushroom":227,"soft cheese":113,"egg":400,"honey":21}),
 "Raspberry Crunch Protein Bowl":(1,"",{"greek yogurt":227,"chia":24,"hemp":20,"raspberries":123}),
}
# Grams of fat per 100 g, for foods with more than a trace.
FAT = {"egg":9.5,"egg yolk":26.5,"sirloin":9,"salmon":4.3,"cream cheese":34,"avocado":14.7,"almond flour":50,"cream":24,
 "gruyere":32,"oats":6.5,"milk":2,"almond milk":1.1,"peanut butter":50,"black beans":.5,"chickpeas":2.6,"corn tortilla":2.9,
 "cheddar":33,"bread":3.3,"whole-grain bread":3.5,"turkey sausage":9,"cottage cheese":4.3,"greek yogurt":.4,"hemp":49,
 "almonds":50,"chicken":2.6,"pork sausage":20,"flour tortilla":8,"yogurt":3.3,"chia":31,"chicken sausage":8,"bran":4.3,
 "whole wheat flour":2.5,"turkey":8,"flax":42,"bacon":42,"english muffin":1.8,"challah":8,"ricotta":11,"granola":20,
 "condensed milk":8.7,"gingersnap":9.8,"soft cheese":28,"plant egg":7,"tofu":8,"silken tofu":2.7,"chickpea flour":6.7,
 "cooked chicken":3.6,"pork":5,"beef":10,"ham":6,"smoked turkey":2,"trout":6,"df cream cheese":25,"df yogurt":3.5,
 "soy milk":1.7,"oat milk":2,"pea milk":1.9,"hemp milk":2,"df cheese":21,"nutritional yeast":5,"sunflower":51,
 "almond butter":55,"tahini":54,"coconut flour":15,"pepitas":49,"quinoa flakes":6,"gf bread":5,"low-carb tortilla":7,
 "rice bran":21,"oat bran":7,"gf flour":1,"oat flour":9,"white flour":1,"cooked lentils":.4,"hummus":10}

# Most to least popular. An editorial ranking from national food polls (eggs, pancakes, bacon and French
# toast lead) and how often dishes recur on reader-favorite lists. Not a measured count.
POPULARITY = """Soft Scrambled Eggs, Bacon and Toast
Fluffy Buttermilk Pancakes
Stale-Bread French Toast
Crisp Belgian Waffles
Eggs Benedict with Blender Hollandaise
Avocado Toast with Eggs
Sausage and Hash Brown Breakfast Casserole
Freezer Breakfast Burritos
Overnight Oats, Four Ways
Biscuits and Sausage Gravy
Overnight French Toast Casserole
Denver Omelet
Steak and Eggs with Herb Butter
Bacon and Gruyère Egg Bites
Sweet and Spicy Glazed Bacon
Hot Honey Breakfast Sandwich
Crustless Ham and Cheese Quiche
Huevos Rancheros
Veggie and Cheddar Egg Muffins
Black Bean Breakfast Tacos
Farmhouse Bacon and Avocado Hash
Lemon Ricotta Pancakes
Spiced Pumpkin Pancakes
Potato, Onion and Egg Skillet
Chickpea Shakshuka
Loaded Greek Yogurt Bowl
Chicken Sausage and Avocado Breakfast Tacos
Peanut Butter Banana Oatmeal
Strawberry Tres Leches French Toast
Blender Cottage Cheese Pancakes
Cottage Cheese Scramble with Turkey Sausage
Chia Superfood Bowl
Mushroom, Spinach and Gruyère Frittata
Blueberry Bran Muffins
Chicken Breakfast Hash
Mushroom, Bacon and Brie Hash
Broccoli Cheddar Cottage Egg Bake
Raspberry Chia Pudding
Turkey and Black Bean Breakfast Bowls
Cream Cheese Pancakes
Egg Roll Breakfast Bowls
Raspberry Crunch Protein Bowl
Salmon and Egg Stuffed Avocados
No-Oat Seed Porridge Jars""".splitlines()
CHAPTER_NEED = {1:"low",2:"cheap",3:"protein",4:"prep",5:"fiber"}


def inline(text):
    text = html.escape(text, quote=False)
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    return re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)


FRACTIONS = {"¼":.25,"½":.5,"¾":.75,"⅓":1/3,"⅔":2/3}
AMOUNT = re.compile(r"^(\d*)([¼½¾⅓⅔]?)((?: \([^)]*\))?(?: (?:oz|lb|cups?|tbsp|tsp|cans?(?: \([^)]*\))?|slices)\b)?) *")


def pretty(x):
    whole, rest = divmod(x + 1e-9, 1)
    mark, value = min([("",0),("⅛",.125),*FRACTIONS.items(),("",1)], key=lambda m: abs(m[1] - rest))
    return f"{int(whole + (value == 1)) or ''}{mark}"


def measure(x, unit):
    unit = unit.strip()
    if unit.startswith("cup") and x < .25: x, unit = x * 16, "tbsp"
    if unit == "tsp" and x >= 6: x, unit = x / 3, "tbsp"
    if unit == "tbsp" and x < 1: x, unit = x * 3, "tsp"
    if unit == "tbsp" and x >= 4: x, unit = round(x / 4) / 4, "cup"
    if unit.startswith("cup"): unit = "cups" if x > 1 else "cup"
    return f"{pretty(x)} {unit}".strip()


def swap_text(line, name, amount):
    if amount.startswith("="): return amount[1:] or name
    m = AMOUNT.match(line)
    lower = name[0].lower() + name[1:] if not re.match(r"Swiss|Neuf|Great|Brussels", name) else name
    if not m[1] and not m[2]: return name
    if not amount: return f"{m[1]}{m[2]}{m[3]} {lower}"
    n = float(m[1] or 0) + FRACTIONS.get(m[2], 0)
    factor, unit = re.match(r"\*([\d.]*) ?(.*)", amount).groups()
    return f"{measure(n * float(factor or 1), unit or m[3])} {lower}"


def load_swaps():
    blocks = []
    for raw in (ROOT / "swaps.txt").read_text().splitlines():
        if not raw.strip() or raw.startswith("#"): continue
        if raw.startswith("@"):
            # the pattern may itself contain "|", so split from the right
            pattern, food, has, check = (x.strip() for x in raw[1:].rsplit("|", 3))
            blocks.append(dict(pattern=pattern, food=food, has=has.split(), check=check.split(), swaps=[], used=False))
        else:
            name, amount, food, ratio, has, check, note = (x.strip() for x in raw.split("|"))
            assert food == "-" or food in FOOD, raw
            blocks[-1]["swaps"].append((name, amount, food, float(ratio), has.split(), check.split(), note))
    for b in blocks:
        assert set(sum([s[4] + s[5] for s in b["swaps"]], b["has"] + b["check"])) <= set(ALLERGENS), b["pattern"]
        # Anything with an allergen needs one swap that contains none of them, so combined allergies still work.
        assert not (b["has"] or b["check"]) or any(not s[4] for s in b["swaps"]), b["pattern"]
        for a in b["has"] + b["check"]:
            assert any(a not in s[4] + s[5] for s in b["swaps"]), f"{b['pattern']}: no swap clear of {a}"
    return blocks


SWAPS = load_swaps()


def ingredient(line, seen, title, grams, servings):
    plain = line.replace("*", "")
    if re.search(r"\beggs?\b", plain) and "yolk" not in plain:
        block = next(b for b in SWAPS if b["pattern"] == "egg:" + EGG_ROLE.get(title, "whole"))
    else:
        block = next((b for b in SWAPS if not b["pattern"].startswith("egg:") and re.search(b["pattern"], plain, re.I)), None)
        assert block, f"No swaps for: {line}"
    block["used"] = True
    food = block["food"]
    if food == "cheese": food = "gruyere" if "Gruy" in plain else "cheddar"
    if food == "berries" and "raspberries" in plain: food = "raspberries"
    grams_used = 0 if food == "-" else grams[food]
    if isinstance(grams_used, list):
        grams_used = grams_used[seen.get(food, 0)]
        seen[food] = seen.get(food, 0) + 1
    weight = grams_used / servings / 100
    def part(f, r): return [0, 0, 0, 0] if f == "-" else [x * weight * r for x in (FOOD[f][0] - FOOD[f][2], FOOD[f][1], FOOD[f][2], FAT.get(f, 0))]
    base = part(food, 1)
    fat = base[3]
    if food == "-" and not plain.startswith("PB&J") and re.search(r"\b(butter|oil)\b", plain):
        m = AMOUNT.match(plain)
        amount = float(m[1] or 0) + FRACTIONS.get(m[2], 0) or 1  # "for the pan" counts as 1 tbsp
        fat = amount * (16 if "cup" in m[3] else 1) * (11.5 if "butter" in plain else 13.6) / servings
    return dict(fat=fat, t=plain, has=block["has"], check=block["check"], sw=[
        dict(n=n, t=swap_text(plain, n, amount), has=has, check=check, note=note,
             d=[round(a - b, 2) for a, b in zip(part(f, r), base)])
        for n, amount, f, r, has, check, note in block["swaps"]])


def split_body(md, *args):
    """Return ingredients, and the page body with ingredient lists as index ranges."""
    items, parts, seen = [], [], {}
    for block in re.split(r"\n\s*\n", md.strip()):
        if block.startswith("- "):
            start = len(items)
            items += [ingredient(l[2:], seen, *args) for l in block.splitlines()]
            parts.append([start, len(items)])
        else:
            parts.append(render(block))
    return items, parts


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


def total(g):
    """A weight may be a list when a recipe uses the same food on several lines."""
    return sum(g) if isinstance(g, list) else g


def level(time, skill):
    """Effort from 1 (up and eating in minutes) to 10 (an hour or more): mostly time, plus technique and advance planning."""
    now, wait, _ = time.partition(", plus")
    minutes = sum(int(n) * (60 if unit == "hour" else 1) for n, unit in re.findall(r"(\d+) (hour|minute)", now))
    assert minutes, time
    steps = (10, 15, 20, 30, 35, 45, 55, 70)
    return min(10, 1 + sum(minutes > s for s in steps) + ["Easy", "Medium", "Challenging"].index(skill) + bool(wait))


PHOTOS = json.loads((ROOT / "photos.json").read_text())
for p in PHOTOS.values():
    assert (ROOT / "public/photos" / p["file"]).exists(), p["file"]

IDEA_PHOTOS = json.loads((ROOT / "idea_photos.json").read_text())
for p in IDEA_PHOTOS.values():
    assert (ROOT / "public/photos" / p["file"]).exists(), p["file"]

PANTRY = []
for l in (ROOT / "pantry.txt").read_text().splitlines():
    if l and not l.startswith("#"):
        i, label, group, pattern, has, check = (x.strip() for x in re.split(r"(?<=\s)\|", l))
        PANTRY.append(dict(id=i, label=label, group=group, pattern=pattern, has=[x for x in has.split(", ") if x], check=[x for x in check.split(", ") if x]))
assert all(a in ALLERGENS for f in PANTRY for a in f["has"] + f["check"])


def foods(line):
    """Foods a recipe line calls for, as groups where any one will do. Every line must name a food or water."""
    if "optional" in line:
        return []
    rest, found = line, []
    for f in PANTRY:
        rest, n = re.subn(f["pattern"], " ", rest, flags=re.I)
        if n: found.append(f["id"])
    assert found or "water" in line, f"No food in pantry.txt for: {line}"
    return [found] if "butter or oil" in line.lower() else [[f] for f in found]


recipes = []
for path in sorted(glob.glob(str(ROOT / "chapters/*.md"))):
    source = Path(path).read_text()
    number, chapter = re.match(r"# Chapter (\d+): (.+)", source).groups()
    head, sep, rest = source.partition("\n---\n")
    sections = re.split(r"(?m)^## ", rest)
    for i, section in enumerate(sections[1:], 1):
        title, body = section.split("\n", 1)
        servings, extra, grams = RECIPES[title]
        carbs, protein, fiber = (sum(total(g) * FOOD[f][k] for f, g in grams.items()) / 100 / servings for k in range(3))
        net = carbs - fiber
        tags = set(extra.split())
        tags |= {t for t, ok in (("low", net <= 10), ("protein", protein >= 30), ("fiber", fiber >= 8)) if ok}
        meta, details = re.match(r"\s*\*\*(.+?)\*\*\n+(.*)", re.sub(r"(?m)^\*Per serving:.*\n\n?", "", body), re.S).groups()
        assert meta.split(" | ")[2:] in (["Easy"], ["Medium"], ["Challenging"]), f"{title} needs Easy, Medium or Challenging after its time"
        items, parts = split_body(details, title, grams, servings)
        fat = sum(i.pop("fat") for i in items)
        calories = 4 * net + 4 * protein + 2 * fiber + 9 * fat
        need = CHAPTER_NEED.get(int(number))
        assert need in tags if need else len(tags) >= 2 or int(number) >= 7, f"{title} breaks its chapter rule: {net:.1f} net, {protein:.1f} protein, {fiber:.1f} fiber"
        tags = [t for t in NEEDS if t in tags]
        n = dict(net=round(net), protein=round(protein), fiber=round(fiber), fat=round(fat), cal=round(calories / 10) * 10)
        line = (f"*Per serving: about {n['cal']} calories, {n['net']} g net carbs, {n['protein']} g protein, {n['fat']} g fat, {n['fiber']} g fiber. "
                 + (f"Fits: {', '.join(NEEDS[t] for t in tags)}." if tags else "")).rstrip() + "*"
        sections[i] = f"{title}\n\n**{meta}**\n\n{line}\n\n{details.rstrip()}\n\n"
        recipes.append(dict(title=title, chapter=chapter, need=[n for i in items for n in foods(i["t"])] + ([["butter", "oil"]] if re.search(r"grease", details, re.I) else []) + ([["salt"]] if "Salt to taste" in details else []), meta=meta.split(" | "), level=level(*meta.split(" | ")[1:]), all_tags=tags, tags=[t for t in tags if t in extra.split()],
                            nutrition=[round(x, 2) for x in (net, protein, fiber, fat)], rank=POPULARITY.index(title), photo=PHOTOS[title], items=items, parts=parts))
    Path(path).write_text((head + sep + "## ".join(sections)).rstrip() + "\n")

assert len(set(POPULARITY)) == len(recipes)
missing = set(RECIPES) - {r["title"] for r in recipes}
assert not missing, f"No chapter entry for {missing}"
for size in range(1, len(NEEDS) + 1):
    for combo in itertools.combinations(NEEDS, size):
        hits = sum(set(combo) <= set(r["all_tags"]) for r in recipes)
        print(f"{hits:3}  {' + '.join(combo)}")
        assert hits, f"No recipe for {combo}"

assert {r["level"] for r in recipes} == set(range(1, 11)), "A level has no recipe"
unused = [b["pattern"] for b in SWAPS if not b["used"]]
assert not unused, f"Unused swaps: {unused}"
for r in recipes:
    del r["all_tags"]
print(sum(len(r["items"]) for r in recipes), "ingredient lines,", sum(len(b["swaps"]) for b in SWAPS), "swaps")
data = json.dumps(recipes, ensure_ascii=False).replace("<", "\\u003c")
page = (ROOT / "template.html").read_text().replace("/*RECIPES*/[]", data).replace("/*ALLERGENS*/{}", json.dumps(ALLERGENS))
pantry = [{k: v for k, v in f.items() if k != "pattern"} for f in PANTRY]
for mark, value in (("/*PANTRY*/[]", json.dumps(pantry, ensure_ascii=False)), ("/*IDEA_PHOTOS*/{}", json.dumps(IDEA_PHOTOS, ensure_ascii=False).replace("<", "\\u003c")), ("/*IDEAS*/", (ROOT / "ideas.js").read_text())):
    assert mark in page, mark
    page = page.replace(mark, value)
# The version changes whenever the page or a photo does. Installed apps compare it to know when to refresh.
digest = hashlib.sha256(page.encode())
for p in sorted((ROOT / "public/photos").glob("*.jpg")):
    digest.update(p.read_bytes())
version = digest.hexdigest()[:12]
(ROOT / "public/index.html").write_text(page.replace("/*VERSION*/", version))
(ROOT / "public/version.json").write_text(json.dumps({"version": version}) + "\n")
print(len(recipes), "recipes")

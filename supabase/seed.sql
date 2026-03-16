-- =============================================
-- Sunday Dinner — Seed Data (5 dishes)
-- Run this in Supabase SQL Editor after migration
-- =============================================

INSERT INTO dishes (name, description, servings, ingredients, instructions, tags) VALUES

(
  'Street-Style Chicken Tacos',
  'Quick and flavorful chicken tacos with fresh cilantro-lime slaw and creamy avocado.',
  2,
  '[
    {"name": "chicken thighs", "quantity": "1", "unit": "lb"},
    {"name": "chili powder", "quantity": "1", "unit": "tbsp"},
    {"name": "cumin", "quantity": "1", "unit": "tsp"},
    {"name": "garlic powder", "quantity": "0.5", "unit": "tsp"},
    {"name": "lime", "quantity": "2", "unit": "whole"},
    {"name": "small flour tortillas", "quantity": "6", "unit": "whole"},
    {"name": "avocado", "quantity": "1", "unit": "whole"},
    {"name": "cilantro", "quantity": "0.25", "unit": "cup"},
    {"name": "red cabbage", "quantity": "1", "unit": "cup"},
    {"name": "sour cream", "quantity": "0.25", "unit": "cup"},
    {"name": "olive oil", "quantity": "1", "unit": "tbsp"},
    {"name": "salt", "quantity": "1", "unit": "tsp"}
  ]'::jsonb,
  '["Mix chili powder, cumin, garlic powder, salt, and juice of 1 lime. Coat chicken thighs in the spice mixture.", "Heat olive oil in a skillet over medium-high heat. Cook chicken 5–6 minutes per side until cooked through. Let rest, then slice.", "Toss shredded red cabbage with juice of remaining lime and a pinch of salt for quick slaw.", "Warm tortillas in a dry skillet or over an open flame for 15 seconds each side.", "Assemble tacos: tortilla, sliced chicken, cabbage slaw, avocado slices, a dollop of sour cream, and fresh cilantro."]'::jsonb,
  ARRAY['Mexican', 'Quick', 'Weeknight']
),

(
  'Creamy Lemon Garlic Pasta',
  'A silky, bright pasta with a lemon-parmesan cream sauce that comes together in 20 minutes.',
  2,
  '[
    {"name": "spaghetti", "quantity": "8", "unit": "oz"},
    {"name": "garlic cloves", "quantity": "4", "unit": "whole"},
    {"name": "butter", "quantity": "2", "unit": "tbsp"},
    {"name": "heavy cream", "quantity": "0.5", "unit": "cup"},
    {"name": "parmesan cheese", "quantity": "0.5", "unit": "cup"},
    {"name": "lemon", "quantity": "1", "unit": "whole"},
    {"name": "red pepper flakes", "quantity": "0.25", "unit": "tsp"},
    {"name": "fresh parsley", "quantity": "2", "unit": "tbsp"},
    {"name": "salt", "quantity": "1", "unit": "tsp"},
    {"name": "black pepper", "quantity": "0.5", "unit": "tsp"}
  ]'::jsonb,
  '["Bring a large pot of salted water to a boil. Cook spaghetti according to package directions. Reserve 1 cup of pasta water before draining.", "While pasta cooks, mince the garlic. Melt butter in a large skillet over medium heat. Add garlic and red pepper flakes, sauté 1 minute until fragrant.", "Pour in heavy cream, bring to a gentle simmer. Add the zest and juice of the lemon.", "Toss drained pasta into the skillet. Add parmesan and toss vigorously, adding pasta water a splash at a time until silky and coated.", "Season with salt and pepper. Serve topped with extra parmesan and chopped parsley."]'::jsonb,
  ARRAY['Italian', 'Quick', 'Comfort Food']
),

(
  'Smash Burgers',
  'Crispy-edged, juicy smash burgers with melty American cheese and tangy special sauce.',
  2,
  '[
    {"name": "ground beef (80/20)", "quantity": "0.75", "unit": "lb"},
    {"name": "American cheese", "quantity": "4", "unit": "slices"},
    {"name": "brioche buns", "quantity": "2", "unit": "whole"},
    {"name": "butter", "quantity": "1", "unit": "tbsp"},
    {"name": "mayonnaise", "quantity": "2", "unit": "tbsp"},
    {"name": "ketchup", "quantity": "1", "unit": "tbsp"},
    {"name": "dill pickle relish", "quantity": "1", "unit": "tbsp"},
    {"name": "yellow onion", "quantity": "0.5", "unit": "whole"},
    {"name": "lettuce", "quantity": "2", "unit": "leaves"},
    {"name": "tomato", "quantity": "1", "unit": "whole"},
    {"name": "salt", "quantity": "1", "unit": "tsp"},
    {"name": "black pepper", "quantity": "0.5", "unit": "tsp"}
  ]'::jsonb,
  '["Mix mayo, ketchup, and pickle relish for the special sauce. Set aside.", "Divide beef into 4 equal balls (about 3 oz each). Season generously with salt and pepper.", "Heat a cast iron skillet over high heat until smoking. Place balls on skillet and immediately smash flat with a sturdy spatula. Cook 2–3 minutes until edges are deeply crispy.", "Flip, add a slice of American cheese to each patty, and cook 1 more minute.", "Butter and toast the brioche buns in the skillet. Build burgers: bottom bun, sauce, lettuce, two patties stacked, tomato, sliced onion, more sauce, top bun."]'::jsonb,
  ARRAY['American', 'Comfort Food', 'Quick']
),

(
  'Ginger Soy Chicken Stir Fry',
  'A vibrant weeknight stir fry loaded with crisp vegetables and a savory ginger-soy glaze.',
  2,
  '[
    {"name": "chicken breast", "quantity": "0.75", "unit": "lb"},
    {"name": "broccoli florets", "quantity": "2", "unit": "cups"},
    {"name": "bell pepper", "quantity": "1", "unit": "whole"},
    {"name": "snap peas", "quantity": "1", "unit": "cup"},
    {"name": "carrots", "quantity": "2", "unit": "whole"},
    {"name": "soy sauce", "quantity": "3", "unit": "tbsp"},
    {"name": "sesame oil", "quantity": "1", "unit": "tbsp"},
    {"name": "fresh ginger", "quantity": "1", "unit": "tbsp"},
    {"name": "garlic cloves", "quantity": "3", "unit": "whole"},
    {"name": "rice vinegar", "quantity": "1", "unit": "tbsp"},
    {"name": "honey", "quantity": "1", "unit": "tbsp"},
    {"name": "cornstarch", "quantity": "1", "unit": "tsp"},
    {"name": "jasmine rice", "quantity": "1", "unit": "cup"},
    {"name": "vegetable oil", "quantity": "2", "unit": "tbsp"},
    {"name": "sesame seeds", "quantity": "1", "unit": "tsp"},
    {"name": "green onions", "quantity": "2", "unit": "whole"}
  ]'::jsonb,
  '["Cook jasmine rice according to package directions.", "Whisk together soy sauce, sesame oil, rice vinegar, honey, and cornstarch in a small bowl. Set sauce aside.", "Slice chicken into thin strips. Mince garlic and grate ginger. Slice bell pepper, julienne carrots.", "Heat vegetable oil in a wok or large skillet over high heat. Stir fry chicken strips 3–4 minutes until golden. Remove and set aside.", "Add broccoli, bell pepper, carrots, and snap peas to the wok. Stir fry 3 minutes until crisp-tender. Add garlic and ginger, cook 30 seconds.", "Return chicken to wok, pour sauce over everything. Toss until everything is coated and sauce thickens, about 1 minute.", "Serve over jasmine rice, garnished with sesame seeds and sliced green onions."]'::jsonb,
  ARRAY['Asian', 'Healthy', 'Weeknight']
),

(
  'Sheet Pan Lemon Herb Chicken',
  'Juicy roasted chicken thighs with roasted vegetables — everything on one pan, minimal cleanup.',
  2,
  '[
    {"name": "bone-in chicken thighs", "quantity": "4", "unit": "whole"},
    {"name": "baby potatoes", "quantity": "0.75", "unit": "lb"},
    {"name": "zucchini", "quantity": "1", "unit": "whole"},
    {"name": "cherry tomatoes", "quantity": "1", "unit": "cup"},
    {"name": "red onion", "quantity": "1", "unit": "whole"},
    {"name": "olive oil", "quantity": "3", "unit": "tbsp"},
    {"name": "lemon", "quantity": "1", "unit": "whole"},
    {"name": "garlic cloves", "quantity": "4", "unit": "whole"},
    {"name": "dried oregano", "quantity": "1", "unit": "tsp"},
    {"name": "dried thyme", "quantity": "1", "unit": "tsp"},
    {"name": "smoked paprika", "quantity": "0.5", "unit": "tsp"},
    {"name": "salt", "quantity": "1", "unit": "tsp"},
    {"name": "black pepper", "quantity": "0.5", "unit": "tsp"},
    {"name": "fresh rosemary", "quantity": "2", "unit": "sprigs"}
  ]'::jsonb,
  '["Preheat oven to 425°F (220°C). Line a large sheet pan with parchment paper.", "Halve the baby potatoes. Cut zucchini into half-moons. Quarter the red onion. Mince garlic.", "In a large bowl, toss potatoes, zucchini, cherry tomatoes, and red onion with 2 tbsp olive oil, half the garlic, oregano, thyme, salt, and pepper. Spread on the sheet pan.", "Pat chicken thighs dry. Rub with remaining olive oil, garlic, smoked paprika, salt, and pepper. Nestle skin-side up among the vegetables. Tuck rosemary sprigs around the pan.", "Squeeze half the lemon over everything. Slice the other half and tuck slices on the pan.", "Roast 35–40 minutes until chicken skin is golden and crispy and internal temp reaches 165°F.", "Let rest 5 minutes before serving. Finish with a squeeze of fresh lemon."]'::jsonb,
  ARRAY['Healthy', 'Easy', 'One-Pan']
);

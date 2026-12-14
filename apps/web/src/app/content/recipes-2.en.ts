import type { RecipeText } from './types';

/** English texts of the built-in recipes (ADR-0116), part 2 of 2, overlaid by id on the German data. */
export const recipesEn2: Readonly<Record<string, RecipeText>> = {
  'lachs-ruehrei': {
    title: 'Scrambled eggs with smoked salmon',
    ingredients: [
      { text: '3 eggs' },
      { text: '80 g smoked salmon' },
      { text: '1 tbsp cream' },
      { text: 'Chives' },
      { text: 'Butter, pepper' },
    ],
    steps: [
      'Whisk the eggs with the cream and pepper, cut the salmon into strips.',
      'Melt butter in a non-stick pan over a low heat.',
      'Add the eggs and let them set slowly, stirring now and then.',
      'Fold in the salmon briefly and serve with chives.',
    ],
  },
  'beeren-kompott': {
    title: 'Berry compote with yoghurt',
    ingredients: [
      { text: '300 g berries, fresh or frozen' },
      { text: '150 g yoghurt' },
      { text: '2 tbsp sugar' },
      { text: 'Cinnamon or vanilla sugar' },
    ],
    steps: [
      'Wash the berries and bring them to the boil with the sugar in a pan.',
      'Simmer over a low heat for 5 minutes until the berries are soft.',
      'Leave the compote to cool.',
      'Serve with yoghurt and sprinkle with cinnamon if you like.',
    ],
  },
  'apfel-crumble': {
    title: 'Apple crumble',
    ingredients: [
      { text: '4 apples' },
      { text: '100 g rolled oats' },
      { text: '80 g cold butter, 80 g flour' },
      { text: '60 g sugar, 1 tsp cinnamon' },
    ],
    steps: [
      'Preheat the oven to 180 °C, peel the apples and cut them into wedges.',
      'Put the apples in a baking dish and sprinkle with 1 tbsp sugar and the cinnamon.',
      'Rub the butter, flour, oats and remaining sugar together into crumbs.',
      'Scatter the crumbs over the apples and bake for 25 minutes until the top is golden brown.',
    ],
  },
  'bananen-glace': {
    title: 'Banana ice cream',
    ingredients: [
      { text: '3 very ripe bananas, frozen the day before' },
      { text: '100 g berries to finish' },
      { text: '1 pinch of cinnamon' },
    ],
    steps: [
      'The day before, peel the bananas, cut them into pieces and freeze them.',
      'Blend the frozen banana pieces until creamy.',
      'If needed, stop briefly and push the mixture back down.',
      'Serve with berries and cinnamon and enjoy straight away.',
    ],
  },
  milchreis: {
    title: 'Rice pudding with cinnamon',
    ingredients: [
      { text: '1 l milk' },
      { text: '120 g short-grain rice' },
      { text: '50 g sugar' },
      { text: 'Cinnamon and 1 pinch of salt' },
    ],
    steps: [
      'Bring the milk to the boil with the rice and salt.',
      'Simmer over a low heat for about 30 minutes, stirring now and then.',
      'Add the sugar and leave to stand for another 5 minutes.',
      'Sprinkle with cinnamon and serve warm.',
    ],
  },
  alplermagronen: {
    title: 'Älplermagronen (Alpine macaroni)',
    ingredients: [
      { text: '300 g macaroni (Hörnli)' },
      { text: '400 g potatoes' },
      { text: '200 g mountain cheese, grated' },
      { text: '2 dl cream' },
      { text: '2 onions' },
      { text: 'Apple sauce to serve', words: ['apple sauce', 'applesauce'] },
      { text: 'Butter, salt, pepper' },
    ],
    steps: [
      'Cook the macaroni and sliced potatoes together in salted water.',
      'Cut the onions into rings and fry them in butter until golden brown.',
      'Drain the macaroni and potatoes and mix with the cheese and cream.',
      'Season with the onions, salt and pepper and serve with apple sauce.',
    ],
  },
  'roesti-spiegelei': {
    title: 'Rösti with fried egg',
    ingredients: [
      { text: '600 g potatoes' },
      { text: '2 eggs' },
      { text: '1 onion, finely chopped' },
      { text: 'Butter, salt, pepper' },
    ],
    steps: [
      'Peel and grate the potatoes, mix with the onion and add salt.',
      'Fry the rösti in butter over a medium heat until crisp, then turn it.',
      'Keep the rösti warm and fry two eggs in the same pan.',
      'Season the eggs with pepper and serve with the rösti.',
    ],
  },
  wurstkaesesalat: {
    title: 'Sausage and cheese salad',
    ingredients: [
      { text: '150 g cervelat or Lyoner sausage, in strips' },
      { text: '150 g Emmental, in strips' },
      { text: '1 cucumber' },
      { text: '1 onion' },
      { text: 'Vinegar, oil, mustard, salt, pepper' },
    ],
    steps: [
      'Cut the sausage and cheese into thin strips.',
      'Dice the onion finely and cut the cucumber into strips as well.',
      'Stir a dressing from vinegar, oil, mustard, salt and pepper.',
      'Mix everything together and leave to marinate for at least 10 minutes.',
    ],
  },
  birchermuesli: {
    title: 'Bircher muesli',
    ingredients: [
      { text: '100 g rolled oats' },
      { text: '2 dl milk or yoghurt' },
      { text: '1 apple, grated' },
      { text: '100 g berries or banana' },
      { text: '1 tbsp lemon juice, 1 tbsp honey' },
    ],
    steps: [
      'Mix the oats with the milk or yoghurt and leave to soak for 5 minutes.',
      'Grate the apple and drizzle with lemon juice so it does not turn brown.',
      'Stir the apple into the muesli and sweeten with honey.',
      'Top with berries or banana and serve.',
    ],
  },
  fotzelschnitten: {
    title: 'Fotzelschnitten (French toast)',
    ingredients: [
      { text: '6 slices of stale bread' },
      { text: '2 dl milk' },
      { text: '2 eggs' },
      { text: '2 tbsp flour, 1 pinch of salt' },
      { text: 'Sugar, cinnamon, butter for frying' },
    ],
    steps: [
      'Whisk the milk with the eggs, flour and salt.',
      'Lay the slices of bread briefly in the mixture until they soak it up.',
      'Fry in butter on both sides until golden brown.',
      'Sprinkle with sugar and cinnamon and serve warm.',
    ],
  },
  'gschwellti-kaese': {
    title: 'Gschwellti (jacket potatoes) with cheese',
    ingredients: [
      { text: '600 g waxy potatoes' },
      { text: '200 g raclette or mountain cheese' },
      { text: '1 onion, in rings' },
      { text: 'Caraway seeds, salt' },
    ],
    steps: [
      'Scrub the potatoes well under running water.',
      'Boil them in a pan of salted water with caraway for 25 to 30 minutes until tender.',
      'Slice the cheese or melt it in a pan.',
      'Serve the potatoes hot in their skins, topped with cheese and onion rings.',
    ],
  },
  'zucchetti-gratin': {
    title: 'Courgette gratin',
    ingredients: [
      { text: '2 courgettes', words: ['courgette', 'zucchini'] },
      { text: '2 tomatoes' },
      { text: '150 g cream' },
      { text: '100 g grated cheese' },
      { text: 'Butter, salt, pepper, nutmeg' },
    ],
    steps: [
      'Preheat the oven to 200 °C and slice the courgettes and tomatoes thinly.',
      'Butter a gratin dish and layer the slices so they overlap like roof tiles.',
      'Season the cream with salt, pepper and nutmeg and pour it over.',
      'Sprinkle with grated cheese and bake for 25 minutes until the top is golden brown.',
    ],
  },
  pouletgeschnetzeltes: {
    title: 'Sliced chicken in cream sauce',
    ingredients: [
      { text: '400 g chicken breast' },
      { text: '200 g button mushrooms' },
      { text: '1 onion' },
      { text: '2 dl cream' },
      { text: 'Oil, stock, flour, salt, pepper' },
    ],
    steps: [
      'Cut the chicken into thin strips and season with salt and pepper.',
      'Chop the onion finely and slice the mushrooms.',
      'Fry the chicken in hot oil in batches and set it aside.',
      'Soften the onion and mushrooms, dust with flour, pour in the stock and cream and return the chicken.',
    ],
  },
};

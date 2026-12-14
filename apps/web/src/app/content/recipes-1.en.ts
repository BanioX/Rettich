import type { RecipeText } from './types';

/** English texts of the built-in recipes (ADR-0116), part 1 of 2, overlaid by id on the German data. */
export const recipesEn1: Readonly<Record<string, RecipeText>> = {
  'spinat-ruehrei': {
    title: 'Scrambled eggs with spinach',
    ingredients: [
      { text: '3 eggs' },
      { text: '1 handful of spinach or lettuce', words: ['spinach'] },
      { text: '1 tbsp milk or cream' },
      { text: 'Grated cheese' },
      { text: 'Butter, salt, pepper' },
    ],
    steps: [
      'Wash the spinach and chop it roughly.',
      'Whisk the eggs with the milk, salt and pepper.',
      'Wilt the spinach briefly in butter, add the eggs and let them set over a medium heat.',
      'Sprinkle with cheese and eat straight away.',
    ],
  },
  'gemuese-suppe': {
    title: 'Vegetable soup from whatever needs using up',
    ingredients: [
      { text: '2 carrots' },
      { text: '2 potatoes' },
      { text: '1 onion' },
      { text: 'Vegetables as you like: tomatoes, mushrooms, spinach' },
      { text: 'Herbs' },
      { text: 'Oil, stock, salt, pepper' },
    ],
    steps: [
      'Chop the onion, dice the carrots and potatoes, and cut the other vegetables small.',
      'Soften the onion in oil, then add the vegetables and cook briefly.',
      'Pour in 1 l of stock and simmer for 20 minutes.',
      'Blend until smooth or leave chunky, season and sprinkle with herbs.',
    ],
  },
  'bananen-pancakes': {
    title: 'Banana pancakes',
    ingredients: [
      { text: '2 ripe bananas' },
      { text: '2 eggs' },
      { text: '1 dl milk' },
      { text: '100 g flour' },
      { text: 'Berries or yoghurt to serve' },
      { text: 'Butter for frying, 1 pinch of salt' },
    ],
    steps: [
      'Mash the bananas with a fork.',
      'Add the eggs, milk, flour and salt and stir until smooth.',
      'Fry small pancakes in butter until golden brown on both sides.',
      'Serve with berries or yoghurt.',
    ],
  },
  'hackfleisch-teigwaren': {
    title: 'Macaroni (Hörnli) with minced meat',
    ingredients: [
      { text: '400 g minced meat' },
      { text: '300 g macaroni (Hörnli)' },
      { text: '1 onion' },
      { text: 'Grated cheese' },
      { text: 'Apple sauce', words: ['apple sauce', 'applesauce'] },
      { text: 'Oil, stock, salt, pepper' },
    ],
    steps: [
      'Cook the macaroni in salted water.',
      'Chop the onion and soften it in oil, add the minced meat and fry until crumbly.',
      'Deglaze with a little stock and season.',
      'Stir in the macaroni and sprinkle with cheese; apple sauce goes well with it.',
    ],
  },
  brotauflauf: {
    title: 'Sweet bread bake',
    ingredients: [
      { text: '250 g stale bread' },
      { text: '4 dl milk' },
      { text: '3 eggs' },
      { text: '2 apples' },
      { text: 'Sugar, cinnamon, butter' },
    ],
    steps: [
      'Preheat the oven to 180 °C, cut the bread into cubes and the apples into wedges.',
      'Whisk the milk, eggs, 3 tbsp sugar and the cinnamon together.',
      'Put the bread and apples in a buttered dish and pour the mixture over them.',
      'Bake for 30 minutes until the top is golden brown.',
    ],
  },
  'joghurt-beeren-bowl': {
    title: 'Yoghurt bowl with fruit',
    ingredients: [
      { text: '150 g yoghurt' },
      { text: '100 g berries, banana or apple' },
      { text: '3 tbsp muesli or rolled oats' },
      { text: '1 tsp honey' },
    ],
    steps: [
      'Put the yoghurt in a bowl.',
      'Wash the berries and cut the banana or apple into small pieces.',
      'Spread the fruit over the yoghurt and sprinkle with muesli.',
      'Finish with a drizzle of honey.',
    ],
  },
  'gurken-dip': {
    title: 'Cucumber and yoghurt dip',
    ingredients: [
      { text: '1 small cucumber' },
      { text: '200 g yoghurt' },
      { text: '1 garlic clove', words: ['garlic'] },
      { text: 'Dill or chives' },
      { text: 'Salt, pepper, 1 dash of lemon juice' },
    ],
    steps: [
      'Wash the cucumber and grate it finely.',
      'Squeeze the grated cucumber well in a sieve.',
      'Stir the yoghurt with the cucumber and finely chopped garlic.',
      'Season with salt, pepper and lemon juice and sprinkle with herbs.',
    ],
  },
  'pilz-rahm-toast': {
    title: 'Creamy mushrooms on toast',
    ingredients: [
      { text: '250 g button mushrooms' },
      { text: '2 dl cream' },
      { text: '2 slices of toast bread' },
      { text: '1 onion' },
      { text: 'Parsley' },
      { text: 'Butter, salt, pepper' },
    ],
    steps: [
      'Clean the mushrooms and slice them, chop the onion finely.',
      'Soften the onion in butter, add the mushrooms and fry until golden brown.',
      'Pour in the cream, simmer for 2 minutes and season.',
      'Toast the bread, spoon the mushrooms on top and sprinkle with parsley.',
    ],
  },
  'tomaten-omelette': {
    title: 'Tomato omelette',
    ingredients: [
      { text: '3 eggs' },
      { text: '2 ripe tomatoes' },
      { text: '40 g hard cheese, grated' },
      { text: 'Chives' },
      { text: 'Butter, salt, pepper' },
    ],
    steps: [
      'Wash the tomatoes and dice them.',
      'Whisk the eggs with salt and pepper.',
      'Heat butter in a frying pan, pour in the eggs and let them set.',
      'Put the tomatoes and cheese on one half, fold the omelette and serve with chives.',
    ],
  },
  'poulet-reis-pfanne': {
    title: 'Chicken and rice pan with peppers',
    ingredients: [
      { text: '250 g chicken breast, cooked or raw' },
      { text: '150 g rice' },
      { text: '1 red pepper', words: ['bell pepper', 'red pepper', 'capsicum'] },
      { text: '1 onion' },
      { text: 'Oil, stock, salt, pepper, paprika' },
    ],
    steps: [
      'Cook the rice in stock as directed on the packet.',
      'Dice the onion and pepper and soften them in oil.',
      'Cut the chicken into pieces and fry it in the pan until cooked through.',
      'Fold in the rice and season with salt, pepper and paprika.',
    ],
  },
  'wurst-kartoffel-pfanne': {
    title: 'Sausage and potato pan',
    ingredients: [
      { text: '4 cervelats or bratwursts' },
      { text: '500 g potatoes, ideally from the day before' },
      { text: '1 onion' },
      { text: 'Mustard', words: ['mustard'] },
      { text: 'Oil, salt, pepper' },
    ],
    steps: [
      'Slice the potatoes and cut the onion into rings.',
      'Fry the potatoes in oil until crisp, then add the onion.',
      'Slice the sausages or add them whole and fry until hot.',
      'Season with salt and pepper and serve with mustard.',
    ],
  },
  'toast-schinken-kaese': {
    title: 'Ham and cheese toast',
    ingredients: [
      { text: '2 slices of toast bread or stale bread' },
      { text: '2 slices of ham or cold cuts' },
      { text: '60 g sliced cheese' },
      { text: 'Butter' },
    ],
    steps: [
      'Preheat the oven grill.',
      'Butter the slices of bread lightly.',
      'Arrange the ham and cheese on the bread.',
      'Grill in the oven for 5 to 7 minutes until the cheese has melted.',
    ],
  },
};

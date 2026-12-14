import { brand } from '@fridgeai/core';
import type { Messages } from '../messages';
import type { Part } from '../messages.en';

export const englishC: Part<Messages> = {
  shopping: {
    what: 'What do you need?',
    placeholder: 'e.g. milk, 2 yoghurts, bread and eggs',
    hint: 'Or say it: tap the microphone on your keyboard.',
    add: 'Add to list',
    addedMany: (count: number) => `${String(count)} items added to the list.`,
    onListSome: (count: number) =>
      count === 1 ? '1 was already on the list.' : `${String(count)} were already on the list.`,
    allOnList: 'All of that is already on the list.',
    added: (name: string) => `${name} is on the list.`,
    onList: (name: string) => `${name} is already on the list.`,
    atHome: (amount: string, name: string, date: string) =>
      `You still have ${amount} ${name} (until ${date}).`,
    more: (count: number) => (count === 1 ? ' And 1 more.' : ` And ${String(count)} more.`),
    stillThere: (amount: string, date: string, place?: string) =>
      `Still there: ${amount}, until ${date}${place === undefined ? '' : ` · ${place}`}`,
    empty: 'Your list is empty. What do you need?',
    open: 'To buy',
    basket: (count: number) => `In the basket (${String(count)})`,
    remove: (name: string) => `Delete ${name}`,
    toInventory: 'Add to stock',
    failed: 'That did not work. Please try again.',
    oftenThrown: (tip: string | undefined) =>
      `You often bin this. ${tip ?? 'Buy smaller or freeze half.'}`,
    share: 'Share list',
    shareTitle: 'Buy again',
    copied: 'Copied.',
    shareFailed: 'Sharing did not work.',
    incoming: 'Received. Check the text and tap ‘Add to list’.',
  },
  restock: {
    title: 'Needed again soon',
    help: 'You buy these at a regular rhythm and they are not at home right now.',
    rhythm: (everyDays: number, lastBought: string) =>
      `about every ${everyDays} days · last on ${lastBought}`,
    add: 'Add to list',
    addLabel: (name: string) => `Add ${name} to the list`,
    failed: 'That did not work. Try again.',
  },
  process: {
    title: 'Process',
    recipesTitle: 'Recipes with your selection',
    recipeUses: (names: string) => `With: ${names}`,
    recipeMissing: (names: string) => `Missing: ${names}`,
    intro: 'Choose what you use, and say what it becomes.',
    ingredients: 'Ingredients',
    search: 'Search stock',
    nothingAtHome: 'There is nothing in stock.',
    noMatch: 'Nothing in stock matches.',
    chosen: (count: number) =>
      count === 0 ? 'Nothing chosen yet' : count === 1 ? '1 chosen' : `${String(count)} chosen`,
    howMuch: (name: string) => `How much ${name}?`,
    comesOut: 'What does it make?',
    made: 'Homemade',
    leftover: 'Leftovers',
    none: 'Nothing left',
    leftoversQuestion: 'Leftovers into the fridge?',
    yes: 'Yes',
    no: 'No',
    name: 'Name',
    namePlaceholder: 'for example chocolate cake',
    leftoverName: (title: string) => `Leftovers: ${title}`,
    save: 'Save',
    needName: 'Enter a name.',
    needIngredients: 'Choose at least one ingredient.',
    failed: 'That did not work. Please try again.',
    cooked: 'Cooked',
  },
  recipes: {
    title: 'Recipes',
    todayTitle: 'Cook today',
    allTitle: 'All recipes',
    allText: 'The whole collection, starting with what suits your stock.',
    listIntro: 'First the recipes for which you are missing the least.',
    todayEmpty: 'Nothing is expiring soon. You will find ideas under ‘All recipes’.',
    empty: 'There are no recipes at the moment.',
    listDetail: (minutes: number | undefined, missing: number, rescues: string) =>
      [
        minutes === undefined ? undefined : `${String(minutes)} min`,
        missing === 0
          ? 'everything there'
          : missing === 1
            ? '1 ingredient missing'
            : `${String(missing)} ingredients missing`,
        rescues === '' ? undefined : `uses up ${rescues}`,
      ]
        .filter(Boolean)
        .join(' · '),
    rescues: (food: string, minutes: number | undefined, missing: number) =>
      `Uses up ${food}${minutes === undefined ? '' : ` · ${String(minutes)} min`}${missing === 0 ? ' · everything there' : ` · ${String(missing)} missing`}`,
    notFound: 'This recipe does not exist (any more).',
    minutes: (minutes: number) => `${String(minutes)} min`,
    servings: (servings: number) => (servings === 1 ? '1 serving' : `${String(servings)} servings`),
    ingredients: 'Ingredients',
    there: 'Have',
    missing: 'Missing',
    atHome: (food: string) => `Have: ${food}`,
    staple: 'Basic stock',
    optional: 'If you have it',
    toList: 'Add missing items to the list',
    onList: (count: number) =>
      count === 0
        ? 'All of that is already on the list.'
        : count === 1
          ? '1 item added to the list.'
          : `${String(count)} items added to the list.`,
    steps: 'How to make it',
    failed: 'That did not work. Please try again.',
    ownTitle: 'My recipes',
    ownDetail: 'Your recipe',
    addRecipe: 'Add recipe',
    addRecipeText: 'Write one down or paste one you copied from somewhere.',
    back: 'Recipes',
    newTitle: 'New recipe',
    editTitle: 'Edit recipe',
    form: {
      title: 'Title',
      minutes: 'Minutes',
      servings: 'Servings',
      ingredients: 'Ingredients',
      ingredientsHint:
        'One ingredient per line, for example ‘200 g Hörnli’. You can simply paste a recipe: bullet points and numbers are removed.',
      steps: 'Steps',
      stepsHint: 'One step per line.',
      save: 'Save',
      needTitle: 'Give the recipe a title.',
      needIngredients: 'Write down at least one ingredient.',
      needNumber: 'Please enter a whole number.',
    },
    edit: 'Edit',
    delete: 'Delete',
    deleteAsk: 'Delete this recipe?',
    deleteYes: 'Yes, delete',
    cancel: 'Cancel',
  },
  knowledge: {
    intro: 'What keeps how long, and how it stays good for longer.',
    explainTitle: 'In short',
    explain: [
      {
        title: 'Best before',
        text: 'Up to this date the producer guarantees the quality. After it, much is still good: look, smell, taste. It does not mean: bin it.',
      },
      {
        title: 'Use by',
        text: 'Found on highly perishable food such as mince, chicken, fish or deli salads. Do not use after this date, even if it still looks good.',
      },
      {
        title: 'Chilling correctly',
        text: 'The fridge should be at 5 °C at most. Meat and fish belong at the bottom, above the vegetable drawer, where it is coldest. Drinks, butter and sauces go in the door.',
      },
      {
        title: 'Freezing and thawing',
        text: 'Freeze food as fresh as possible, well wrapped and with a date. Thaw it in the fridge. Do not refreeze raw food that has thawed; once cooked, it can be frozen again.',
      },
    ],
    everydayTitle: 'Day to day',
    everyday: [
      {
        title: 'Process and leftovers',
        text: 'Ingredients become a dish: on an item, tap ‘Process’. The value of the ingredients carries over into the new dish. You can then put leftovers back in the fridge.',
      },
      {
        title: 'Spots and ‘Where is what?’',
        text: 'Note where something is kept, with a photo if you like. You will find the spots under ‘More’ in ‘Where is what?’. On an item, tap ‘Note spot’.',
      },
      {
        title: 'Always have it',
        text: 'On an item you set a minimum stock. If the stock falls below it, the product goes onto ‘Buy again’.',
      },
      {
        title: 'Belongs to',
        text: 'Mark something with the initials of the person it belongs to. Without a mark, anyone in the household may use it. You will find the people in Settings, under the cog at the top right.',
      },
      {
        title: 'Badges',
        text: 'Badges are for saving food, cooking and planning, never for shopping. They are calculated on the device from your data. You will find them under ‘More’.',
      },
      {
        title: 'Climate balance',
        text: 'It shows how much CO₂e, water and land went into producing what you saved. The values come from a study and are estimates. Under ‘More’ in ‘Climate balance’ you can see how it is calculated.',
      },
      {
        title: 'Select and pots',
        text: 'In your stock, tap ‘Select’. With ‘Move to’ you put everything in another place; the pots below complete the selection: used, binned, processed or buy again.',
      },
      {
        title: 'Take a photo',
        text: 'Photograph a pack or a receipt. The app recognises what it is and reads the name, quantity, date and a barcode on the device. For a pack you choose from up to three suggestions. Fresh food without a label you type in.',
      },
      {
        title: 'Photograph the date',
        text: 'When adding an item, you can photograph the date on the pack. The app reads it on the device and does not keep the photo.',
      },
      {
        title: 'Holiday check',
        text: 'Before a holiday, you see under ‘More’ what expires before you return. What can be frozen goes into the freezer with one tap.',
      },
      {
        title: 'Worth a look',
        text: 'A few items carry a small {i}: they are expensive, reach their use-by date today or tomorrow, are delicate and already open, or have often ended up in your bin. On the item page the {i} tells you why, with a tip.',
      },
      {
        title: 'Backup',
        text: 'Everything stays on this device. That is why an export now and then is worthwhile, under ‘Settings’ in ‘Your data’. That way your data is not lost if the device fails.',
      },
      {
        title: 'Nutrition for fresh food',
        text: 'Fresh food such as chicken breast, minced beef or apples has no label. For these, the app shows average values from the Swiss food composition database of the FSVO and marks them ‘estimated’. If you photograph a nutrition table, its values apply.',
      },
      {
        title: 'What is left of the pack',
        text: 'For items counted in pieces, such as eggs or cheese slices, the item page shows a ring with one segment per piece, for example ‘7 of 10 left’. Tap the ring and one piece is used; press and hold it to bin a piece or put the last one back. Cheese slices count as a pack: a swipe in the list takes the whole pack, the ring one slice.',
      },
      {
        title: 'Backup with a password',
        text: 'When exporting, you can choose ‘Protect with password’. The app encrypts the file on the device and asks for the password on import. Without the password the file cannot be opened.',
      },
      {
        title: 'App lock',
        text: 'In Settings (cog at the top right) you can lock the app under ‘Your data’. It then opens only after Face ID, Touch ID or your device passcode. The device checks this itself, without a server.',
      },
      {
        title: `Share to ${brand.name}`,
        text: 'On Android the app appears in the share menu: if you share a text, such as a shopping list from a message, it lands in ‘Buy again’, and a tap on ‘Add to list’ takes it over. A long press on the app icon opens the shopping list, the receipt, ‘Add’ or the fridge check directly.',
      },
      {
        title: 'Features',
        text: 'The app starts in ‘Full’, with everything. In Settings (cog at the top right), under ‘Features’, you choose ‘Standard’ or ‘Simple’: only shopping and what you should use today. Under ‘Full’ you switch each group on or off. Hiding deletes nothing.',
      },
    ],
    guideTitle: 'Shelf life A–Z',
    search: 'Search food',
    searchPlaceholder: 'e.g. yoghurt, pesto, mince',
    noMatch: 'Nothing found for that. Try another word.',
    groups: {
      dairy: 'Dairy',
      meat: 'Meat',
      fish: 'Fish',
      produce: 'Fruit and vegetables',
      bakery: 'Bread and pastries',
      prepared: 'Ready meals and dips',
      pantry: 'Cupboard',
      drinks: 'Drinks',
      frozen: 'Frozen',
      reserve: 'Emergency supply',
      non_food: 'Household',
    },
    keeps: (time: string, place: string) => `Keeps ${time} (${place})`,
    opened: (time: string) => `opened ${time}`,
    freezer: (time: string) => `Frozen: keeps ${time}`,
    noFreezer: 'Not for freezing',
    scoreLabel: (score: number, level: string) => `Shelf life ${String(score)} of 10, ${level}`,
    levels: { high: 'delicate', medium: 'medium', low: 'robust' },
    didYouKnow: 'Did you know?',
    facts: [
      'More than a quarter of avoidable food loss in Switzerland occurs in households (FOEN).',
      'In Switzerland, around 310 kg of food per person per year is lost avoidably, from field to plate (FOEN).',
      'Switzerland aims to halve avoidable food loss by 2030. By 2025 it had fallen by only around 5 % (FOEN).',
      'A Swiss household bins food worth around CHF 600 a year (WWF).',
      'Worldwide, around 673 million people went hungry in 2024, about one person in twelve (FAO 2025).',
      'In Africa, more than one person in five went hungry in 2024, around 307 million (FAO 2025).',
      'Around 2.3 billion people lived with moderate or severe food insecurity in 2024 (FAO 2025).',
      'Worldwide, around 19 % of the food that reaches shops and homes ends up in the bin (UNEP 2024).',
      'Around 60 % of the food that ends up in the bin worldwide comes from households (UNEP 2024).',
      'Households worldwide bin at least one billion meals every day (UNEP 2024).',
      'Food loss and waste cause 8 to 10 % of global greenhouse gas emissions (UNEP 2024).',
      'In Switzerland, organisations such as Tischlein deck dich and Schweizer Tafel pass surplus food from shops on to people with little money.',
      'Best before does not mean ‘bin it’: yoghurt, hard cheese and pasta are often still good after it.',
      'Bread from the day before becomes Fotzelschnitten (French toast), croutons or breadcrumbs.',
      'Apples and bananas give off a ripening gas. Stored separately, the other fruit ripens more slowly.',
      'Fresh herbs keep longer in a glass of water, like a bunch of flowers.',
      'Hard cheese with a little mould: cut it away generously. Bin soft cheese, yoghurt and bread with mould entirely.',
      'Soup, sauce, tomato purée and pesto can be frozen in portions, for example in an ice cube tray.',
      'The coldest part of the fridge is at the bottom, above the vegetable drawer. That is where meat and fish belong.',
      'Limp carrots and wilted lettuce often become crisp again in cold water.',
      'Vegetable peelings and stalks make a stock: simmer, strain, done.',
    ],
  },
};

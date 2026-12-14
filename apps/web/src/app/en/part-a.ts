import { brand } from '@fridgeai/core';
import type { Messages } from '../messages';
import type { Part } from '../messages.en';

export const englishA: Part<Messages> = {
  nav: {
    start: 'Home',
    inventory: 'Stock',
    add: 'Add',
    knowledge: 'Know-how',
    more: 'More',
  },
  pages: {
    start: 'Home',
    inventory: 'Stock',
    add: 'Add',
    receipt: 'Upload receipt',
    shopping: 'Buy again',
    knowledge: 'Know-how',
    more: 'More',
    history: 'Journal',
    data: 'Your data',
    spots: 'Where is it?',
    addItem: 'Add item',
    check: 'Fridge check',
    achievements: 'Badges',
    climate: 'Climate balance',
    people: 'People',
    extras: 'Features',
    settings: 'Settings',
    about: `About ${brand.name}`,
    language: 'Language',
  },
  errors: {
    title: 'Something went wrong',
    text: 'Please reload the app. Your data stays on this device.',
    updating: 'New version',
    updatingText: 'The app has been updated and is reloading. One moment.',
    reload: 'Reload',
    home: 'Go to Home',
    storage:
      'Local storage is not available. Is private mode on? The app needs it to save your stock.',
  },
  defaults: { householdName: 'My household', memberName: 'Me' },
  expiry: {
    doNotEat: 'Do not use',
    pastBestBefore: (days: number) => (days === 1 ? 'since yesterday' : `for ${String(days)} days`),
    today: 'today',
    tomorrow: 'tomorrow',
    inDays: (days: number) => `in ${String(days)} days`,
    until: (when: string) => `until ${when}`,
  },
  dateField: {
    placeholder: 'DD.MM.YYYY',
    estimated: 'estimated',
    openCalendar: 'Open calendar',
    presetsLabel: 'Quick pick',
    invalid: 'Not a valid date, e.g. 06.11.2026',
    expired: 'This date is in the past. The item has already expired.',
    presets: {
      day: (n: number) => (n === 1 ? 'tomorrow' : `${String(n)} days`),
      week: (n: number) => (n === 1 ? '1 week' : `${String(n)} weeks`),
      month: (n: number) => (n === 1 ? '1 month' : `${String(n)} months`),
      year: (n: number) => (n === 1 ? '1 year' : `${String(n)} years`),
    },
    relative: {
      today: 'today',
      tomorrow: 'tomorrow',
      yesterday: 'yesterday',
      days: (n: number) => `${String(n)} days`,
      weeks: (n: number) => (n === 1 ? '1 week' : `${String(n)} weeks`),
      months: (n: number) => (n === 1 ? '1 month' : `${String(n)} months`),
      years: (n: number) => (n === 1 ? '1 year' : `${String(n)} years`),
      future: (amount: string) => `in ${amount}`,
      past: (amount: string) => `${amount} ago`,
    },
  },
  units: { pcs: 'pc.', g: 'g', ml: 'ml' },
  packText: {
    full: {
      whole: (packs: number, per: string) =>
        packs === 1 ? `1 pack of ${per} pc.` : `${String(packs)} packs of ${per} pc.`,
      both: (packs: number, per: string, open: string) =>
        `${String(packs)} ${packs === 1 ? 'pack' : 'packs'} of ${per} + ${open} pc.`,
    },
    short: {
      whole: (packs: number, per: string) => `${String(packs)} × ${per} pc.`,
      both: (packs: number, per: string, open: string) => `${String(packs)} × ${per} + ${open} pc.`,
    },
    opened: (open: string, per: string) => `${open} of ${per} pc.`,
  },
  locations: {
    fridge: 'Fridge',
    freezer: 'Freezer',
    pantry: 'Cupboard',
    reserve: 'Emergency supply',
  },
  today: {
    simple: {
      empty: 'Nothing expires today. Add your next shop, and you will see here what comes first.',
      shop: 'Add a shop',
      shopHint: 'Photograph a receipt or barcode',
    },
    locationTiles: {
      title: 'Storage locations',
      label: (location: string, items: number, urgent: number) =>
        `${location}: ${items === 1 ? '1 item' : `${String(items)} items`}${
          urgent === 0 ? '' : `, ${String(urgent)} due soon`
        }`,
    },
    backup: {
      title: 'Backup',
      never: 'Only on this device, no backup yet',
      since: (days: number) => `Only on this device, backed up ${String(days)} days ago`,
    },
    valueShort: 'In the fridge',
    estimated: 'partly estimated',
    expiringTitle: 'Use today',
    expiringEmpty: 'Nothing expires in the next 3 days.',
    showAll: (count: number) => `Show all (${String(count)})`,
    intro: {
      eyebrow: `Welcome to ${brand.name}`,
      title: "Don't throw money in the bin.",
      text: 'Here you see what you have at home, what expires soon and what ends up in the bin. Everything stays on your device.',
      receipt: 'Upload receipt',
      photo: 'Take photo',
      barcode: 'Scan barcode',
      item: 'Add item',
      waysLabel: 'Other ways into your stock',
      howTitle: 'How it works',
      steps: [
        {
          title: 'Upload receipt',
          text: 'The PDF from the Coop or Migros app, a screenshot or a photo. The app reads items, prices and shop.',
        },
        {
          title: 'Stock at a glance',
          text: 'The expiry date is estimated by category. What expires soon is at the top here.',
        },
        {
          title: 'Use instead of bin',
          text: 'Swipe left when you have used something, right when you have binned it. The Balance shows you what ends up in the bin.',
        },
      ],
    },
    impactTitle: (month: string) => `Balance ${month}`,
    weekTitle: 'Your week',
    weekPeriod: (from: string, to: string) => `${from} to ${to}`,
    weekNoWaste: 'Nothing binned. No money ended up in the bin.',
    weekTip: 'What you binned is in the Journal. There you see what repeats.',
    weekJournal: 'View in Journal',
    weekSeen: 'Seen',
    impactSince: {
      less: (percent: number, now: string, first: string) =>
        `Since your first month you bin ${String(percent)}% less: ${now} instead of ${first}.`,
      more: (percent: number, now: string, first: string) =>
        `Since your first month you bin ${String(percent)}% more: ${now} instead of ${first}.`,
      same: (now: string) => `Since your first month you bin the same amount: ${now}.`,
    },
    used: 'Used',
    wasted: 'Binned',
    wastedCount: (count: number) =>
      count === 0 ? 'nothing' : count === 1 ? '1 item' : `${String(count)} items`,
    loadDemo: 'Load sample data',
  },
  check: {
    rowDetail: 'Is everything still there? About 30 seconds',
    intro: 'One tap per item. What is gone counts too.',
    progress: (step: number, total: number) => `${String(step)} of ${String(total)}`,
    question: 'Is this still there?',
    still: 'Still there',
    half: 'Half',
    eaten: 'Used',
    wasted: 'Binned',
    back: 'Back',
    empty: 'There is nothing in the fridge. There is nothing to check.',
    doneTitle: 'Done, your fridge is up to date.',
    summary: (counts: { still: number; half: number; eaten: number; wasted: number }) => {
      const parts = [
        counts.still > 0 ? `${String(counts.still)} still there` : '',
        counts.half > 0 ? `${String(counts.half)} half` : '',
        counts.eaten > 0 ? `${String(counts.eaten)} used` : '',
        counts.wasted > 0 ? `${String(counts.wasted)} binned` : '',
      ].filter((part) => part !== '');
      return parts.join(', ');
    },
    noSpot: 'No fixed spot',
    toToday: 'Back to Home',
    failed: 'That did not work. Please try again.',
  },
  inventory: {
    tabsLabel: 'Storage locations',
    view: {
      label: 'Sort',
      expiry: 'By expiry',
      kind: 'By type',
      tilesLabel: 'Types',
      count: (count: number) => (count === 1 ? '1 item' : `${String(count)} items`),
      now: (count: number) => `${String(count)} now`,
      soon: (count: number) => `${String(count)} soon`,
      tile: (kind: string, count: number, now: number, soon: number) =>
        [
          kind,
          count === 1 ? '1 item' : `${String(count)} items`,
          ...(now > 0 ? [`${String(now)} due now`] : []),
          ...(soon > 0 ? [`${String(soon)} due soon`] : []),
        ].join(', '),
    },
    kinds: {
      fish: 'Fish',
      meat: 'Meat',
      leftovers: 'Leftovers',
      dairy: 'Dairy',
      vegetables: 'Vegetables',
      fruit: 'Fruit',
      bakery: 'Bread and baked goods',
      ready: 'Ready meals and dips',
      sweets: 'Sweets',
      drinks: 'Drinks',
      grains: 'Grains and pasta',
      tins: 'Tins and sauces',
      spices: 'Oil and spices',
      rations: 'Emergency rations',
      household: 'Household',
      other: 'Other',
    },
    putAway: {
      title: 'Put away',
      subline: (count: number) =>
        `Where things go: ${count === 1 ? '1 item' : `${String(count)} items`} from your receipt.`,
      noSpot: 'No fixed spot',
      expires: (date: string, estimated: boolean) =>
        `Keeps until ${date}${estimated ? ' (estimated)' : ''}`,
      dateSaved: (name: string, date: string) => `${name}: good until ${date}, saved.`,
      done: 'Done',
    },
    empty: 'Nothing here yet.',
    reserveTip:
      'The Swiss government recommends an emergency supply for about one week and 9 litres of water per person.',
    add: 'Add',
    closed: {
      eaten: (name: string) => `${name}: saved as used.`,
      wasted: (name: string) => `${name}: saved as binned.`,
      shared_out: (name: string) => `${name}: saved as used.`,
    },
    deleted: (name: string) => `${name} deleted.`,
    undo: 'Undo',
    rebuy: 'Buy again',
    rebought: (name: string) => `${name} is on ‘Buy again’.`,
    rebuyAlready: (name: string) => `${name} is already on ‘Buy again’.`,
    rebuyFailed: 'That did not work. Please try again.',
    processed: (name: string | null, place: string, count: number) =>
      [
        name === null ? 'Cooked.' : `${name} is ${place}.`,
        count === 0 ? '' : `${count === 1 ? '1 ingredient' : `${String(count)} ingredients`} used.`,
      ]
        .filter(Boolean)
        .join(' '),
    processedUndone: (count: number) =>
      count === 0
        ? 'Undone.'
        : `Undone. ${count === 1 ? 'The ingredient is' : `${String(count)} ingredients are`} back in stock.`,
    receiptImported: (count: number) =>
      `${count === 1 ? '1 item' : `${String(count)} items`} added from your receipt.`,
    receiptUndone: (count: number) =>
      count === 0
        ? 'Receipt undone.'
        : `Receipt undone: ${count === 1 ? '1 item' : `${String(count)} items`} removed again.`,
    undone: (name: string) => `${name} is back in stock.`,
    undoFailed: 'Undo did not work. Please try again.',
    select: {
      enter: 'Select',
      done: 'Done',
      all: 'Select all',
      none: 'Select none',
      count: (n: number) => `${String(n)} selected`,
      edit: 'Edit',
      moveTo: 'Move to',
      here: 'here',
      in: {
        fridge: 'in the fridge',
        freezer: 'in the freezer',
        pantry: 'in the cupboard',
        reserve: 'in the emergency supply',
      },
      movedOne: (name: string, place: string) => `${name} is now ${place}.`,
      movedMany: (n: number, place: string) => `${String(n)} items are now ${place}.`,
      unfit: (names: readonly string[], place: string) =>
        `${names.join(', ')} ${names.length === 1 ? 'does' : 'do'} not belong ${place}, ${names.length === 1 ? 'it stays' : 'they stay'} here.`,
      failed: 'That did not work. Please try again.',
      dragHint: 'Hold and drag onto a storage location or a pot above, or tap above.',
      parcel: (n: number) => `${String(n)} items`,
    },
    bulk: {
      title: (n: number) => `Edit ${String(n)} items`,
      close: 'Close',
      expiresLabel: 'Keeps until',
      apply: 'Apply',
      spotLegend: 'Spot',
      noSpot: 'No fixed spot',
      spotsHint: 'You create spots on the item page or under ‘Where is it?’.',
      openedTitle: 'Opened',
      openAll: 'Mark all as opened',
      changedOne: (name: string) => `${name} updated.`,
      changedMany: (n: number) => `${String(n)} items updated.`,
      allOpened: 'All were already opened.',
      failedSome: (names: readonly string[]) =>
        `${names.join(', ')}: that did not work. ${names.length === 1 ? 'The item stays' : 'The items stay'} selected.`,
    },
    settle: {
      label: 'Finish selection',
      eaten: 'Used',
      wasted: 'Binned',
      process: 'Process',
      rebuy: 'Buy again',
      delete: 'Delete',
      deletedOne: (name: string) => `${name} deleted.`,
      deletedMany: (n: number) => `${String(n)} items deleted.`,
      deletedNames: (names: readonly string[]) =>
        names.length <= 3
          ? names.join(', ')
          : `${names.slice(0, 3).join(', ')} and ${String(names.length - 3)} more`,
      hint: 'Tap items, then choose what happens to them.',
      doneOne: (name: string, outcome: 'eaten' | 'wasted') =>
        `${name} ${outcome === 'eaten' ? 'used' : 'binned'}.`,
      doneMany: (n: number, outcome: 'eaten' | 'wasted') =>
        `${String(n)} items ${outcome === 'eaten' ? 'used' : 'binned'}.`,
      failedSome: (names: readonly string[]) =>
        `${names.join(', ')}: that did not work. ${names.length === 1 ? 'The item stays' : 'The items stay'} selected.`,
      rebuyOne: (name: string) => `${name} is on ‘Buy again’.`,
      rebuyMany: (n: number) => `${String(n)} items are on ‘Buy again’.`,
      rebuyAlreadyOne: (name: string) => `${name} was already on ‘Buy again’.`,
      rebuyAlreadyMany: (n: number) => `${String(n)} items were already on ‘Buy again’.`,
      cancel: 'Cancel',
    },
  },
};

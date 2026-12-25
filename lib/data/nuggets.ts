import type { Item } from '../items'

// Named by chain, like fries, so copy reads "McDonald's wins" and "McDonald's vs Wendy's Nuggets".
// `kind` is the style, and picks the glyph (`nuggetOf` in `lib/glyphs.ts`).
export const nuggets: Item[] = [
  {
    id: 0,
    slug: 'mcdonalds',
    name: "McDonald's",
    fullName: "McDonald's Chicken McNuggets",
    kind: 'Tempura',
    tags: ['Light batter', 'White meat', 'Four shapes', 'Dip-friendly'],
    note: 'Airy tempura shell, four famous shapes. The one the rest get compared to.',
    about:
      "Chicken McNuggets are white meat chicken in a light, crispy tempura batter. They come in four shapes McDonald's calls the bell, the boot, the ball and the bow tie. René Arend, the chain's first executive chef, developed them, and they reached US menus in 1983.",
  },
  {
    id: 1,
    slug: 'wendys',
    name: "Wendy's",
    fullName: "Wendy's Crispy Chicken Nuggets",
    kind: 'Breaded',
    tags: ['Golden breading', 'White meat', 'Bite-sized', 'Dip-friendly'],
    note: 'Golden, crisp and easy to eat by the handful.',
    about:
      "Wendy's Crispy Chicken Nuggets are all-white-meat chicken, crisp outside and tender inside. Wendy's calls them Nuggs, and sells them beside a spicy version and its bigger chicken tenders, Tendys.",
  },
  {
    id: 2,
    slug: 'wendys-spicy',
    name: "Wendy's Spicy",
    fullName: "Wendy's Spicy Chicken Nuggets",
    kind: 'Spicy',
    tags: ['Peppery heat', 'White meat', 'Spicy breading', 'Fan favorite'],
    note: 'Real pepper heat before you reach for a sauce.',
    about:
      "Wendy's Spicy Chicken Nuggets are all-white-meat chicken, marinated and breaded in a blend of peppers and spices. Wendy's once took them off the menu, then brought them back after fans asked for them by the thousands and a tweet about it passed two million likes.",
  },
  {
    id: 3,
    slug: 'burger-king',
    name: 'Burger King',
    fullName: 'Burger King Chicken Nuggets',
    kind: 'Breaded',
    tags: ['New recipe', 'White meat', 'Golden breading', 'Crunchy'],
    note: 'Rebuilt in 2026 with white meat and a crunchier coat.',
    about:
      'Burger King announced new Chicken Nuggets in August 2026: 100% white meat chicken with a new marinade and a crispier golden breading. New honey mustard, Buffalo and sweet and sour sauces arrived with them.',
  },
  {
    id: 4,
    slug: 'chick-fil-a',
    name: 'Chick-fil-A',
    fullName: 'Chick-fil-A Nuggets',
    kind: 'Hand-breaded',
    tags: ['Whole breast meat', 'Peanut oil', 'Pressure cooked', 'Dip-friendly'],
    note: 'Bites of the chicken sandwich, minus the bun. Made for that sauce.',
    about:
      'Chick-fil-A Nuggets are bite-sized pieces of boneless chicken breast, seasoned, freshly breaded and pressure cooked in refined peanut oil. They joined the menu in 1982, after guests asked for bite-sized pieces of the chicken from the original sandwich.',
  },
  {
    id: 5,
    slug: 'chick-fil-a-grilled',
    name: 'Chick-fil-A Grilled',
    fullName: 'Chick-fil-A Grilled Nuggets',
    kind: 'Grilled',
    tags: ['No breading', 'Smoky', 'Marinated', 'Whole breast meat'],
    note: 'No breading at all: smoky, juicy and a little virtuous.',
    about:
      "Chick-fil-A Grilled Nuggets are bite-sized pieces of boneless chicken breast, marinated and grilled for a smoky, backyard taste, with no breading. They started as a Kid's Meal entrée in 2012 and moved to the main menu in 2014.",
  },
  {
    id: 6,
    slug: 'kfc',
    name: 'KFC',
    fullName: 'KFC Chicken Nuggets',
    kind: 'Hand-breaded',
    tags: ['Original Recipe', '11 herbs + spices', 'White meat', 'Craggy crust'],
    note: 'The bucket, shrunk. Original Recipe crust on every bite.',
    about:
      "KFC's Chicken Nuggets are 100% white meat chicken, hand-breaded in the chain's Original Recipe with its 11 herbs and spices. They launched nationwide in March 2023.",
  },
  {
    id: 7,
    slug: 'carls-jr',
    name: "Carl's Jr.",
    fullName: "Carl's Jr. Chicken Stars",
    kind: 'Stars',
    tags: ['Star-shaped', 'Crispy', 'Kid favorite', 'Dip-friendly'],
    note: 'Star-shaped, and yes, that makes them taste better.',
    about:
      "Carl's Jr. Chicken Stars are crispy, star-shaped chicken nuggets served with a dipping sauce. They come in orders of six or nine, and in a kids' meal.",
  },
  {
    id: 8,
    slug: 'jack-in-the-box',
    name: 'Jack in the Box',
    fullName: 'Jack in the Box Chicken Nuggets',
    kind: 'Breaded',
    tags: ['Golden breading', 'Tender', 'Late-night', 'Dip-friendly'],
    note: 'Simple, breaded and there for you after midnight.',
    about:
      'Jack in the Box Chicken Nuggets are warm, tender breaded nuggets, sold in orders of four or eight, or as a combo with fries and a drink.',
  },
  {
    id: 9,
    slug: 'white-castle',
    name: 'White Castle',
    fullName: 'White Castle Chicken Rings',
    kind: 'Rings',
    tags: ['Ring-shaped', 'Crispy', 'Shareable', 'Dip-friendly'],
    note: 'A nugget with a hole in it. More edge, more crunch.',
    about:
      'White Castle Chicken Rings are breaded chicken in the shape of an onion ring, sold as a snack and stacked on sliders with cheese. In a 2020 survey of its email subscribers, White Castle said more than 87% preferred them to chicken nuggets.',
  },
  {
    id: 10,
    slug: 'sonic',
    name: 'Sonic',
    fullName: 'Sonic Premium Chicken Bites',
    kind: 'Bites',
    tags: ['Seasoned breading', 'White meat', 'Poppable', 'Dip-friendly'],
    note: 'Small, seasoned and gone before the light changes.',
    about:
      "Sonic's Premium Chicken Bites are pieces of white meat chicken lightly coated in a seasoned breading. They're on the snacks menu, or in a combo.",
  },
  {
    id: 11,
    slug: 'shake-shack',
    name: 'Shake Shack',
    fullName: 'Shake Shack Chicken Bites',
    kind: 'Bites',
    tags: ['Whole white meat', 'Crispy', 'Poppable', 'Choice of sauce'],
    note: 'Whole-meat bites with a proper crunch. Tidy, like the burgers.',
    about:
      "Shake Shack's Chicken Bites are crispy bites of whole white meat chicken, raised without antibiotics and served with a choice of sauce. They first appeared in February 2019 as Chick'n Bites.",
  },
  {
    id: 12,
    slug: 'bojangles',
    name: 'Bojangles',
    fullName: 'Bojangles Bo Bites',
    kind: 'Hand-breaded',
    tags: ['Tender meat', 'Crispy', 'Biscuit on the side', 'Southern'],
    note: 'Cut-up tenders with a biscuit riding along. Hard to argue with.',
    about:
      'Bo Bites are bite-sized pieces of hand-breaded chicken tender, served with a made-from-scratch buttermilk biscuit and a dipping sauce. Bojangles introduced them in October 2024.',
  },
  {
    id: 13,
    slug: 'jollibee',
    name: 'Jollibee',
    fullName: 'Jollibee Chicken Nuggets',
    kind: 'Hand-breaded',
    tags: ['White meat', 'Crunchy', 'Gravy for dipping', 'New in 2026'],
    note: 'Crunchy, juicy and dunked in gravy, the Jollibee way.',
    about:
      "Jollibee's Chicken Nuggets are 100% white meat chicken breast, freshly breaded and seasoned throughout. They reached US restaurants in July 2026, in orders of 5 to 30, and gravy is one of the dips.",
  },
  {
    id: 14,
    slug: 'cook-out',
    name: 'Cook Out',
    fullName: 'Cook Out Chicken Nuggets',
    kind: 'Breaded',
    tags: ['White meat', 'Crispy', 'Tray side', 'Six sauces'],
    note: 'A side order that thinks it is a main. Get them on a tray.',
    about:
      'Cook Out Chicken Nuggets are crispy, all white meat nuggets that come five to an order with a sauce: Cook Out Sauce, BBQ, honey mustard, Polynesian, ranch or Buffalo. They also count as one of the sides on a Cook Out tray.',
  },
]

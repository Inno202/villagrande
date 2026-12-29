import type { PhotoId } from './photos.ts';

export interface Room {
  slug: string;
  name: string;
  type: string;
  /** Rand per night for the room. */
  rate: number;
  sleeps: number;
  tags: string[];
  line: string;
  story: string[];
  features: string[];
  main: PhotoId;
  second: PhotoId;
  gallery: PhotoId[];
}

/** Rates follow the guest house's own LekkeSlaap listing (December 2026). Change them here.
 * Descriptions only mention what can be seen in the photographs. */
export const rooms: Room[] = [
  {
    slug: 'botanical',
    name: 'The Botanical Room',
    type: 'Luxury Room with Lounge',
    rate: 1600,
    sleeps: 2,
    tags: ['Velvet lounge', 'Kitchenette', 'Outside door'],
    line: 'Timber walls, banana-leaf wallpaper and a red velvet lounge that opens to the outdoors.',
    story: [
      'Warm timber runs from wall to wall here, broken by a sliding door papered in oversized banana leaves. Black beaded pendants hang low on either side of the bed.',
      'Past the foot of the bed, red velvet seats gather around a patterned rug. The kitchenette and an outside door are a few steps away.',
    ],
    features: ['Lounge with velvet seating', 'Microwave, kettle and fridge', 'Air conditioning', 'Bathrobes', 'Door to the outside', 'Hanging space on wheels'],
    main: 'botanical-bed',
    second: 'botanical-lounge',
    gallery: ['botanical-bed', 'botanical-lounge', 'botanical-robes'],
  },
  {
    slug: 'noir',
    name: 'The Noir Room',
    type: 'Luxury Room',
    rate: 1500,
    sleeps: 2,
    tags: ['Arched headboard', 'Private bathroom'],
    line: 'A tall black arch behind crisp white linen, and a bathroom dressed in medallion wallpaper.',
    story: [
      'The darkest room in the house, and the calmest. A plush black headboard rises in a full arch behind the bed, with white linen and a soft grey throw in front of it.',
      'In the bathroom, silver medallion wallpaper meets black walls, a fluted vanity and a mirrored sunburst almost as wide as the counter.',
    ],
    features: ['Full-height arched headboard', 'Bathroom with fluted vanity', 'Sunburst feature mirror', 'Bedside lamp and drawers', 'Marble-look floors'],
    main: 'noir-bed',
    second: 'noir-vanity',
    gallery: ['noir-bed', 'noir-vanity', 'noir-mirror'],
  },
  {
    slug: 'pearl',
    name: 'The Pearl Room',
    type: 'Luxury Room with Bath',
    rate: 1900,
    sleeps: 2,
    tags: ['Freestanding bath', 'Glass shower', 'Kitchenette'],
    line: 'Crystal chandeliers, a silver buttoned headboard and a freestanding bath behind a carved screen.',
    story: [
      'Silver damask, houndstooth and crystal, all in one room. The headboard is deep-buttoned and framed in mirror, so the chandelier shows twice.',
      'A carved palm-leaf screen hides the freestanding bath. There is a separate glass shower, a sitting area with armchairs and a television, and a kitchenette of its own.',
    ],
    features: ['Freestanding bath', 'Separate glass shower', 'Sitting area with television', 'Microwave, kettle and fridge', 'Air conditioning', 'Dressing table'],
    main: 'damask-bed',
    second: 'damask-bath',
    gallery: ['damask-bed', 'damask-screen', 'damask-bath', 'damask-bathroom', 'damask-lounge', 'damask-kitchenette', 'damask-shower', 'damask-towels'],
  },
];

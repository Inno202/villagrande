/** Photos live in Cloudinary (cloud dpvkfc93p, folder villamedia). */
const CLOUD = 'dpvkfc93p';

export const photos = {
  'botanical-bed': 'Bed with a brown faux-fur throw, black beaded pendant lamps and three round timber mirrors',
  'botanical-lounge': 'Kitchenette, red velvet seats and a patterned rug beside the open door to the patio',
  'botanical-robes': 'Banana-leaf sliding door with two charcoal bathrobes hanging beside it',
  'marble-vanity': 'Double basins against dramatic black and white marble-look walls',
  'noir-bed': 'White bed against a tall black arched headboard, with patterned cushions',
  'noir-vanity': 'Black fluted vanity with a sunburst mirror, white orchid and beaded zebra head',
  'noir-mirror': 'Close view of the mirrored sunburst frame above the basin',
  'damask-bed': 'Silver buttoned headboard, houndstooth throw and crystal chandelier',
  'damask-screen': 'Freestanding bath behind a carved palm-leaf screen',
  'damask-bath': 'Freestanding white bath with black taps next to an ornate oval mirror',
  'damask-bathroom': 'Crystal chandelier above a striped vanity and ornate white mirror',
  'damask-shower': 'Glass shower lined with black and white octagonal tiles',
  'damask-lounge': 'Sitting area with houndstooth armchairs, black ottomans and a television',
  'damask-kitchenette': 'Kitchenette with microwave, kettle and fridge under a black counter',
  'damask-towels': 'Folded white towels on a black rail',
  'exterior-sign': 'Villa Grande sign and crest above a palm and sandstone paving',
  'garden-palm': 'Palm tree and white wrought-iron table on the lawn',
  'garden-lawn': 'Garden with white tables, agapanthus and tall trees',
  'swing-shelf': 'Rope-hung timber shelf under five caged pendant lamps at night',
} as const;

export type PhotoId = keyof typeof photos;

/** The first source crop, for the one photo saved with a counter in its corner. */
const PRE: Partial<Record<PhotoId, string>> = { 'swing-shelf': 'c_crop,w_1080,h_572,x_0,y_120/' };

/** Sized, compressed image address. The originals are 1080px wide, so never ask for more. */
export function photoUrl(id: PhotoId, w: number, ratio?: number, gravity = 'center') {
  const width = Math.min(Math.round(w), 1080);
  const size = ratio ? `c_fill,g_${gravity},w_${width},h_${Math.round(width / ratio)}` : `c_limit,w_${width}`;
  return `https://res.cloudinary.com/${CLOUD}/image/upload/${PRE[id] ?? ''}${size}/f_auto,q_auto/${id}`;
}

import rawDetails from './inspection-details.json';
import rawQueue from './inspections.json';
import rawImages from './images.json';
import catalog from './insulator-conditions.json';

const conditions = Object.fromEntries(catalog.conditions.map((item) => [item.id, item]));
const images = rawImages.map((image) => ({
  ...image,
  detections: image.detections.map((detection) => {
    const condition = conditions[detection.conditionId];
    return { ...detection, condition: condition.condition, cav: condition.cav };
  }),
}));
const rank = { A: 0, B: 1, C: 2, D: 3, E: 4 };
const worstCav = images.flatMap((image) => image.detections).reduce(
  (worst, detection) => rank[detection.cav] > rank[worst] ? detection.cav : worst,
  'A'
);
export const detailsData = Object.fromEntries(Object.entries(rawDetails).map(([id, detail]) => [
  id, { ...detail, images, worstCav },
]));
export const queueData = {
  ...rawQueue,
  records: rawQueue.records.map((record) => ({
    ...record,
    worstCav,
    defectCount: images.reduce((count, image) => count + image.detections.length, 0),
    defects: ['Insulator string'],
  })),
};

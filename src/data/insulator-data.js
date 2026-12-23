import rawDetails from './inspection-details.json';
import rawQueue from './inspections.json';
import rawImages from './images.json';
import insulatorCatalog from './insulator-conditions.json';
import crossarmCatalog from './crossarm-conditions.json';

// Asset types inspected by the model. Each has its own condition → CAV catalog.
export const ASSET_TYPES = {
  Insulator: { label: 'Insulator', defect: 'Insulator string', catalog: insulatorCatalog },
  Crossarm: { label: 'Crossarm', defect: 'Crossarm', catalog: crossarmCatalog },
};
export const allConditions = Object.values(ASSET_TYPES).flatMap((t) => t.catalog.conditions);

const conditions = Object.fromEntries(allConditions.map((item) => [item.id, item]));
const images = rawImages.map((image) => ({
  ...image,
  detections: image.detections.map((detection) => {
    const condition = conditions[detection.conditionId];
    return { ...detection, condition: condition.condition, cav: condition.cav };
  }),
}));
const rank = { A: 0, B: 1, C: 2, D: 3, E: 4 };

const detections = images.flatMap((image) => image.detections);
const worstCav = detections.reduce(
  (worst, detection) => rank[detection.cav] > rank[worst] ? detection.cav : worst,
  'A'
);
const defects = Object.keys(ASSET_TYPES)
  .filter((type) => detections.some((d) => d.label === type))
  .map((type) => ASSET_TYPES[type].defect);

export const detailsData = Object.fromEntries(Object.entries(rawDetails).map(([id, detail]) => [
  id,
  { ...detail, worstCav, images },
]));
export const queueData = {
  ...rawQueue,
  records: rawQueue.records.map((record) => ({
    ...record,
    worstCav,
    defectCount: detections.length,
    defects,
  })),
};

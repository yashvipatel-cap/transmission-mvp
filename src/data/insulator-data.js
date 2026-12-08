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

// Risk Score per 80.10-04-05 (Defect Risk Level, Rev 0):
//   Risk Score = CAVR + AR + a(FR) + b(PR); insulator example uses a=b=0.5.
// Mock inputs where the standard's tables aren't available to us:
//   AR by circuit voltage class (doc example: 69 kV −10, 230 kV 10, 500 kV 20),
//   FR from worst nearby-wildfire status, PR has no data → Not Available = 10.
const CAVR = { A: 0, B: 20, C: 40, D: 60, E: 80 };
const VOLTAGE_AR = { '5L': 20, '2L': 10, '1L': -10 }; // 500 kV / 230 kV / 69 kV classes
const FIRE_FR = { 'Out of control': 20, 'Being held': 15, 'Under control': 10 };
const NOT_AVAILABLE = 10;
const W_FR = 0.5;
const W_PR = 0.5;

export function riskFor(cav, inspection) {
  const cavr = CAVR[cav] ?? 0;
  const ar = VOLTAGE_AR[(inspection.circuit || '').slice(0, 2)] ?? 0;
  const fr = (inspection.wildfires || []).reduce((worst, f) => Math.max(worst, FIRE_FR[f.status] || NOT_AVAILABLE), 0) || NOT_AVAILABLE;
  const pr = NOT_AVAILABLE;
  const score = Math.round((cavr + ar + W_FR * fr + W_PR * pr) * 10) / 10;
  const level = score >= 100 ? 'L1' : score >= 99 ? 'L2' : score >= 75 ? 'L3' : score >= 60 ? 'L4' : score >= 55 ? 'L5' : 'L6';
  return { score, level, cavr, ar, fr, pr };
}

const worstCav = images.flatMap((image) => image.detections).reduce(
  (worst, detection) => rank[detection.cav] > rank[worst] ? detection.cav : worst,
  'A'
);
export const detailsData = Object.fromEntries(Object.entries(rawDetails).map(([id, detail]) => [
  id,
  {
    ...detail,
    worstCav,
    images: images.map((image) => ({
      ...image,
      detections: image.detections.map((detection) => ({ ...detection, risk: riskFor(detection.cav, detail) })),
    })),
  },
]));
export const queueData = {
  ...rawQueue,
  records: rawQueue.records.map((record) => ({
    ...record,
    worstCav,
    risk: riskFor(worstCav, detailsData[record.id] || record),
    defectCount: images.reduce((count, image) => count + image.detections.length, 0),
    defects: ['Insulator string'],
  })),
};

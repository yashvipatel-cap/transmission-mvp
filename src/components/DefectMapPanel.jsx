import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { brand, tint } from '../colors';

// Schematic tiles [x, y, w, h] in a 668x454 viewBox, matching the wireframe.
const TILES = [
  [0, 0, 178, 128], [198, 0, 282, 128], [496, 0, 172, 128],
  [0, 148, 178, 186], [198, 148, 282, 186], [496, 148, 172, 186],
  [0, 346, 178, 108], [198, 346, 282, 108], [496, 346, 172, 108],
];
const NODE = { x: 332, y: 250 };
// Marker pills and where each leader line attaches to its pill.
const PILLS = [
  { x: 207, y: 177, w: 108, h: 34, ax: 281, ay: 211 },
  { x: 389, y: 271, w: 108, h: 38, ax: 366, ay: 273 },
];

const shade = (i) => (i === 0 ? brand.spruce : brand.sea);

function SchematicMap({ inspection, detections }) {
  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <svg viewBox="0 0 668 454" width="100%" role="img" aria-label="Schematic map">
        {TILES.map(([x, y, w, h]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width={w} height={h} fill={tint.light} />
            <rect x={x + 20} y={y + 20} width={w - 40} height={h - 40} fill={tint.mid} />
          </g>
        ))}
        <line x1="42" y1="250" x2="626" y2="250" stroke={brand.stone} strokeWidth="4" />
        {detections.slice(0, PILLS.length).map((d, i) => {
          const p = PILLS[i];
          return (
            <g key={d.id}>
              <line x1={NODE.x} y1={NODE.y} x2={p.ax} y2={p.ay} stroke={brand.spruce} strokeWidth="2" />
              <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={p.h / 2} fill={shade(i)} />
              <text x={p.x + p.w / 2} y={p.y + p.h / 2 + 5} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">
                {d.id} · {d.confidence}%
              </text>
            </g>
          );
        })}
        <circle cx={NODE.x} cy={NODE.y} r="10" fill={brand.spruce} stroke={brand.ice} strokeWidth="3" />
        <text x="352" y="282" fontSize="13" fontWeight="700" fill={brand.spruce}>{inspection.structure}</text>
      </svg>
      <Box sx={{ position: 'absolute', top: 16, left: 16, width: 244, bgcolor: '#fff', border: 1, borderColor: 'divider', borderRadius: 1, px: 1.5, py: 1 }}>
        <Typography sx={{ fontSize: 11, fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>{inspection.region}</Typography>
        <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{inspection.circuit} · {inspection.voltage}</Typography>
      </Box>
      <Box sx={{ position: 'absolute', top: 16, right: 16, bgcolor: '#fff', width: 36, height: 42, display: 'grid', placeItems: 'center', borderRadius: 1, fontWeight: 700, fontSize: 13 }}>N</Box>
      <Box sx={{ position: 'absolute', bottom: 16, left: 16, bgcolor: '#fff', borderRadius: 1, px: 1.25, py: 0.75, fontSize: 12, color: 'text.secondary' }}>
        Schematic map · markers offset for clarity
      </Box>
    </Box>
  );
}

function DefectCard({ d, index, selected, onSelect }) {
  return (
    <Box onClick={() => onSelect(d.id)} sx={{ border: 1, borderColor: selected ? 'secondary.main' : 'divider', boxShadow: selected ? '0 0 0 1px #05A1C6' : 'none', cursor: 'pointer', borderRadius: 1, p: 2, mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{ bgcolor: shade(index), color: '#fff', fontSize: 13, fontWeight: 700, px: 0.9, py: 0.5, borderRadius: 0.5 }}>{d.id}</Box>
        <Typography sx={{ fontWeight: 700 }}>{d.defect}</Typography>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
        <Typography variant="body2" color="text.secondary">AI confidence</Typography>
        <Typography sx={{ fontSize: 28 }}>{d.confidence}%</Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={d.confidence}
        sx={{ height: 4, borderRadius: 2, bgcolor: tint.mid, '& .MuiLinearProgress-bar': { bgcolor: shade(index) } }}
      />
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        <b>{d.priority} priority</b> · {d.structure}
      </Typography>
    </Box>
  );
}

export default function DefectMapPanel({ inspection, detections, selectedId, onSelect }) {
  return (
    <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
      <Box sx={{ flex: '1 1 668px', minWidth: 0 }}>
        <SchematicMap inspection={inspection} detections={detections} />
        <Typography sx={{ fontWeight: 700, mt: 2 }}>{inspection.gps.lat}, {inspection.gps.lng}</Typography>
        <Typography variant="body2" color="text.secondary">
          Both defects use the image GPS location at structure {inspection.structure}.
        </Typography>
      </Box>
      <Box sx={{ flex: '0 0 340px', maxWidth: '100%' }}>
        <Typography variant="h2" sx={{ mb: 1 }}>Defect points ({detections.length})</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontSize: 12 }}>AI score = model confidence</Typography>
        {detections.map((d, i) => (
          <DefectCard key={d.id} d={d} index={i} selected={d.id === selectedId} onSelect={onSelect} />
        ))}
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: 12 }}>AI findings require inspector validation.</Typography>
      </Box>
    </Box>
  );
}

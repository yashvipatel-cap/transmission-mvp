import Box from '@mui/material/Box';
import { brand, tint } from '../colors';

// Placeholder image (no photo asset in the wireframes) with a bounding-box overlay.
// bbox values are percentages of the image width/height.
export default function DetectionImage({ detections, selectedId, onSelect }) {
  return (
    <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 10', bgcolor: tint.mid, border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
      <svg viewBox="0 0 100 62.5" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <rect width="100" height="62.5" fill={tint.mid} />
        <line x1="0" y1="31" x2="100" y2="31" stroke={brand.stone} strokeWidth="0.8" />
        <rect x="46" y="8" width="8" height="46" fill={brand.sand} />
        {detections.map((d) => {
          const active = d.id === selectedId;
          const { x, y, width, height } = d.bbox;
          const by = y * 0.625;
          const bh = height * 0.625;
          const color = active ? brand.sea : brand.spruce;
          return (
            <g key={d.id} onClick={() => onSelect(d.id)} style={{ cursor: 'pointer' }} data-testid={`bbox-${d.id}`}>
              <rect
                x={x} y={by} width={width} height={bh}
                fill={active ? 'rgba(5,161,198,0.2)' : 'transparent'}
                stroke={color}
                strokeWidth={active ? 0.8 : 0.4}
                strokeDasharray={active ? undefined : '1.5 1'}
              />
              <rect x={x} y={by - 3.2} width="6" height="3.2" fill={color} />
              <text x={x + 3} y={by - 0.9} fontSize="2.2" fill={brand.ice} textAnchor="middle" fontWeight="700">{d.id}</text>
            </g>
          );
        })}
      </svg>
    </Box>
  );
}

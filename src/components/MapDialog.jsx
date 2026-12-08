import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import CloseIcon from '@mui/icons-material/Close';
import L from 'leaflet';
import LeafletMap, { esc } from './LeafletMap';
import { accent, bg, border, cav, cavBorder, cavText, riskLevel, telemetryFont } from '../colors';

const shades = [accent.cyan, '#F59E0B', accent.emerald];

export const FIRE_STATUS = {
  'Out of control': '#FA4616',
  'Being held': '#E8927C',
  'Under control': '#9C948D',
};

function fireIcon(status) {
  const c = FIRE_STATUS[status] || '#FA4616';
  return L.divIcon({
    className: '',
    html: `<div style="transform:translate(-50%,-100%);filter:drop-shadow(0 1px 3px rgba(0,0,0,.4))">
      <svg width="26" height="32" viewBox="0 0 24 30">
        <path fill="${c}" stroke="#fff" stroke-width="1.5"
          d="M12 1c1.6 4.5-5 6.5-5 12a5 5 0 0 0 10 0c0-2-1-3.5-2-4.5 1.5 2 3 3.5 3 6a7.5 7.5 0 1 1-15 0C3 8.5 10.5 6.5 12 1z"/>
      </svg></div>`,
    iconSize: [0, 0],
  });
}

function pillIcon(d, i) {
  return L.divIcon({
    className: '',
    html: `<div style="
      background:var(--bg-panel);color:${shades[i % shades.length]};font-weight:700;font-size:12px;
      padding:5px 12px;border-radius:999px;white-space:nowrap;border:1px solid ${shades[i % shades.length]};
      font-family:'JetBrains Mono',Consolas,monospace;box-shadow:0 0 10px rgba(56,189,248,.35);
      transform:translate(-50%,-50%);">${d.id} · ${(d.score*100).toFixed(0)}%</div>`,
    iconSize: [0, 0],
  });
}

const labelName = (l) =>
  ({ Wishbone: 'Wishbone insulator', String: 'Insulator string', Pole: 'Pole', Crossarm: 'Crossarm' })[l] || l;

const structureIcon = L.divIcon({
  className: '',
  html: `<div style="width:14px;height:14px;border-radius:50%;background:${accent.cyan};
    border:3px solid #fff;box-shadow:0 0 0 4px ${accent.cyanSoft},0 0 12px rgba(56,189,248,.6);transform:translate(-50%,-50%)"></div>`,
  iconSize: [0, 0],
});

export default function MapDialog({ open, onClose, inspection, detections = [] }) {
  if (!inspection) return null;
  const { gps, wildfires = [] } = inspection;
  const dLat = 0.0004;
  const bounds = L.latLngBounds(
    [[gps.lat, gps.lng], ...wildfires.map((f) => [f.lat, f.lng])]
  ).pad(0.12);

  const setupMap = (map) => {
    wildfires.forEach((f) => {
      L.circle([f.lat, f.lng], {
        radius: Math.sqrt((f.sizeHa * 10000) / Math.PI),
        color: FIRE_STATUS[f.status], weight: 1.5, fillColor: FIRE_STATUS[f.status], fillOpacity: 0.15, dashArray: '5 4',
      }).addTo(map);
    });
    wildfires.forEach((f) => {
      L.marker([f.lat, f.lng], { icon: fireIcon(f.status), title: f.name, alt: f.name })
        .bindTooltip(`<b>${esc(f.name)}</b>`, { direction: 'top', offset: [0, -28] })
        .bindPopup(`<b>${esc(f.name)}</b><br>${esc(f.status)} · ${esc(f.sizeHa)} ha<br>${esc(f.distanceKm)} km from ${esc(inspection.structure)}`)
        .addTo(map);
    });
    L.marker([gps.lat, gps.lng], { icon: structureIcon, title: `Structure ${inspection.structure}`, alt: `Structure ${inspection.structure}` })
      .bindTooltip(`<b>${esc(inspection.structure)}</b>`, { permanent: true, direction: 'right', offset: [8, 0] })
      .bindPopup(`<b>${esc(inspection.structure)}</b><br>Circuit ${esc(inspection.circuit)}<br>${esc(inspection.images?.[0]?.file || '')}`)
      .addTo(map);
    detections.forEach((d, i) => {
      L.marker([gps.lat + dLat * (i + 1), gps.lng + dLat * (i % 2 === 0 ? -1 : 1)], {
        icon: pillIcon(d, i), title: `${labelName(d.label)}, AI score ${(d.score*100).toFixed(1)}%`, alt: labelName(d.label),
      })
        .bindPopup(`<b>${esc(labelName(d.label))}</b><br>AI score ${(d.score*100).toFixed(1)}% · ${esc(d.condition)} · CAV ${esc(d.cav)}`)
        .addTo(map);
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth={false} PaperProps={{ sx: { width: 1080, maxWidth: '92vw', borderRadius: 2 } }}>
      <Box sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="h2" sx={{ fontSize: '1.35rem' }}>Image location</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {inspection.id} &nbsp;/&nbsp; Circuit {inspection.circuit.split(' ')[0]} &nbsp;/&nbsp; Structure {inspection.structure} &nbsp;/&nbsp; {inspection.region}
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="small" sx={{ border: `1px solid ${border.default}` }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
      <Divider sx={{ borderColor: border.default }} />

      <Box sx={{ display: 'flex', gap: 3, px: 3, py: 2.5, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: '1 1 620px', minWidth: 0 }}>
          <Box sx={{ height: 420, borderRadius: 1.5, overflow: 'hidden', border: `1px solid ${border.default}` }}>
            <LeafletMap
              label="Image location map"
              bounds={bounds}
              setup={setupMap}
              resetKey={`${inspection.id}|${open}|${detections.length}`}
            />
          </Box>
          <Typography sx={{ fontWeight: 700, mt: 2, fontFamily: telemetryFont, fontSize: 14 }}>
            {Math.abs(gps.lat).toFixed(4)}° N, {Math.abs(gps.lng).toFixed(4)}° W
          </Typography>
          <Typography variant="body2" color="text.secondary">
            All detections use the image GPS location at structure {inspection.structure}.
          </Typography>
          {wildfires.length > 0 && (
            <Box sx={{ display: 'flex', gap: 2.5, mt: 1.5, flexWrap: 'wrap' }}>
              {Object.entries(FIRE_STATUS).map(([label, color]) => (
                <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: color, display: 'inline-block' }} />
                  <Typography variant="body2" color="text.secondary">Wildfire: {label.toLowerCase()}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        <Box sx={{ flex: '0 0 330px', maxWidth: '100%' }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1.05rem' }}>Detections ({detections.length})</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>AI score is the model's confidence, 0 to 100%</Typography>
          {detections.map((d, i) => (
            <Box key={d.id} sx={{ border: `1px solid ${border.default}`, borderRadius: 1.5, p: 2, mb: 2, bgcolor: bg.card }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ bgcolor: `color-mix(in srgb, ${shades[i % shades.length]} 14%, transparent)`, color: shades[i % shades.length], border: `1px solid ${shades[i % shades.length]}`, fontFamily: telemetryFont, fontSize: 13, fontWeight: 700, px: 1, py: 0.4, borderRadius: 0.75 }}>
                  {d.id}
                </Box>
                <Typography sx={{ fontWeight: 700 }}>{labelName(d.label)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mt: 1.5 }}>
                <Typography variant="body2" color="text.secondary">AI score</Typography>
                <Typography sx={{ fontSize: 26, fontFamily: telemetryFont }}>{(d.score*100).toFixed(1)}%</Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.round(d.score * 100)}
                sx={{ height: 4, borderRadius: 2, bgcolor: 'var(--track)', '& .MuiLinearProgress-bar': { bgcolor: shades[i % shades.length] } }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                {d.condition} ·{' '}
                <Box component="b" sx={{ color: cavText[d.cav], bgcolor: cav[d.cav], border: `1px solid ${cavBorder[d.cav]}`, px: 0.6, borderRadius: 0.5 }}>CAV {d.cav}</Box>
                {' '}· {inspection.structure}
              </Typography>
              {d.risk && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  Risk score
                  <Box component="span" sx={{ fontFamily: telemetryFont, fontSize: 12 }}>{d.risk.score}</Box>
                  <Box component="span" title={riskLevel[d.risk.level].action} sx={{ bgcolor: riskLevel[d.risk.level].bg, color: riskLevel[d.risk.level].text, px: 0.6, borderRadius: 0.5, fontWeight: 700, fontSize: 12 }}>
                    {d.risk.level}
                  </Box>
                </Typography>
              )}
            </Box>
          ))}
          <Typography variant="body2" color="text.secondary">AI detections require inspector validation.</Typography>

          {wildfires.length > 0 && (
            <>
              <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', mt: 3 }}>Nearby wildfires ({wildfires.length})</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Within 60 km of {inspection.structure}</Typography>
              {wildfires.map((f) => (
                <Box key={f.id} sx={{ border: `1px solid ${border.default}`, borderRadius: 1.5, p: 1.75, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: bg.card }}>
                  <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: FIRE_STATUS[f.status], flexShrink: 0 }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{f.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {f.status} · {f.sizeHa} ha · {f.distanceKm} km away
                    </Typography>
                  </Box>
                </Box>
              ))}
            </>
          )}
        </Box>
      </Box>

      <Divider sx={{ borderColor: border.default }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 3, py: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {inspection.images?.length} images · {inspection.model} · Example data
        </Typography>
        <Button variant="contained" onClick={onClose}>Done</Button>
      </Box>
    </Dialog>
  );
}

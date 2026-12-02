import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import CloseIcon from '@mui/icons-material/Close';
import { MapContainer, TileLayer, Marker, Popup, Tooltip, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { brand, tint } from '../colors';

const shades = [brand.spruce, brand.sea, brand.arbutus];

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
      background:${shades[i % shades.length]};color:#fff;font-weight:700;font-size:12px;
      padding:5px 12px;border-radius:999px;white-space:nowrap;
      font-family:Arial,sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.3);
      transform:translate(-50%,-50%);">${d.id} · ${Math.round(d.score * 100)}%</div>`,
    iconSize: [0, 0],
  });
}

const labelName = (l) =>
  ({ Wishbone: 'Wishbone insulator', String: 'Insulator string', Pole: 'Pole', Crossarm: 'Crossarm' })[l] || l;

const structureIcon = L.divIcon({
  className: '',
  html: `<div style="width:14px;height:14px;border-radius:50%;background:${brand.spruce};
    border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);transform:translate(-50%,-50%)"></div>`,
  iconSize: [0, 0],
});

export default function MapDialog({ open, onClose, inspection, detections = [] }) {
  if (!inspection) return null;
  const { gps, wildfires = [] } = inspection;
  const dLat = 0.0004;
  const bounds = L.latLngBounds(
    [[gps.lat, gps.lng], ...wildfires.map((f) => [f.lat, f.lng])]
  ).pad(0.12);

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
          <IconButton onClick={onClose} size="small" sx={{ border: `1px solid ${tint.mid}` }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
      <Divider sx={{ borderColor: tint.mid }} />

      <Box sx={{ display: 'flex', gap: 3, px: 3, py: 2.5, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: '1 1 620px', minWidth: 0 }}>
          <Box sx={{ height: 420, borderRadius: 1.5, overflow: 'hidden', border: `1px solid ${tint.mid}` }}>
            <MapContainer key={inspection.id} bounds={bounds} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {wildfires.map((f) => (
                <Circle
                  key={`c-${f.id}`}
                  center={[f.lat, f.lng]}
                  radius={Math.sqrt((f.sizeHa * 10000) / Math.PI)}
                  pathOptions={{ color: FIRE_STATUS[f.status], weight: 1.5, fillColor: FIRE_STATUS[f.status], fillOpacity: 0.15, dashArray: '5 4' }}
                />
              ))}
              {wildfires.map((f) => (
                <Marker key={f.id} position={[f.lat, f.lng]} icon={fireIcon(f.status)}>
                  <Tooltip direction="top" offset={[0, -28]}>
                    <b>{f.name}</b>
                  </Tooltip>
                  <Popup>
                    <b>{f.name}</b><br />
                    {f.status} · {f.sizeHa} ha<br />
                    {f.distanceKm} km from {inspection.structure}
                  </Popup>
                </Marker>
              ))}
              <Marker position={[gps.lat, gps.lng]} icon={structureIcon}>
                <Tooltip permanent direction="right" offset={[8, 0]}>
                  <b>{inspection.structure}</b>
                </Tooltip>
                <Popup>
                  <b>{inspection.structure}</b><br />
                  Circuit {inspection.circuit}<br />
                  {inspection.images?.[0]?.file}
                </Popup>
              </Marker>
              {detections.map((d, i) => (
                <Marker key={d.id} position={[gps.lat + dLat * (i + 1), gps.lng + dLat * (i % 2 === 0 ? -1 : 1)]} icon={pillIcon(d, i)}>
                  <Popup>
                    <b>{labelName(d.label)}</b><br />
                    AI confidence {Math.round(d.score * 100)}% · component detection
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </Box>
          <Typography sx={{ fontWeight: 700, mt: 2 }}>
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
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>AI score = model confidence</Typography>
          {detections.map((d, i) => (
            <Box key={d.id} sx={{ border: `1px solid ${tint.mid}`, borderRadius: 1.5, p: 2, mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ bgcolor: shades[i % shades.length], color: '#fff', fontSize: 13, fontWeight: 700, px: 1, py: 0.4, borderRadius: 0.75 }}>
                  {d.id}
                </Box>
                <Typography sx={{ fontWeight: 700 }}>{labelName(d.label)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mt: 1.5 }}>
                <Typography variant="body2" color="text.secondary">AI confidence</Typography>
                <Typography sx={{ fontSize: 26 }}>{Math.round(d.score * 100)}%</Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.round(d.score * 100)}
                sx={{ height: 4, borderRadius: 2, bgcolor: tint.mid, '& .MuiLinearProgress-bar': { bgcolor: shades[i % shades.length] } }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                Component detection · <b style={{ color: d.cav === 'E' || d.cav === 'D' ? '#FA4616' : '#046A38' }}>CAV {d.cav}</b> · {inspection.structure}
              </Typography>
            </Box>
          ))}
          <Typography variant="body2" color="text.secondary">AI detections require inspector validation.</Typography>

          {wildfires.length > 0 && (
            <>
              <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', mt: 3 }}>Nearby wildfires ({wildfires.length})</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Within 60 km of {inspection.structure}</Typography>
              {wildfires.map((f) => (
                <Box key={f.id} sx={{ border: `1px solid ${tint.mid}`, borderRadius: 1.5, p: 1.75, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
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

      <Divider sx={{ borderColor: tint.mid }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 3, py: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {inspection.images?.length} images · {inspection.model} · Example data
        </Typography>
        <Button variant="contained" onClick={onClose}>Done</Button>
      </Box>
    </Dialog>
  );
}

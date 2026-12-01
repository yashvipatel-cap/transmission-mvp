import { useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Radio from '@mui/material/Radio';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { MapContainer, TileLayer, Marker, Tooltip, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import MapDialog, { FIRE_STATUS } from '../components/MapDialog';
import InspectionImageViewer from '../components/InspectionImageViewer';
import { brand, tint } from '../colors';
import detailsData from '../data/inspection-details.json';
import queueData from '../data/inspections.json';

const miniStructureIcon = L.divIcon({
  className: '',
  html: `<div style="width:12px;height:12px;border-radius:50%;background:${brand.spruce};
    border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);transform:translate(-50%,-50%)"></div>`,
  iconSize: [0, 0],
});

function Card({ title, sub, children, sx }) {
  return (
    <Box sx={{ bgcolor: '#fff', border: `1px solid ${tint.mid}`, borderRadius: 2, p: 2.5, ...sx }}>
      {title && <Typography sx={{ fontWeight: 700, fontSize: '1.05rem' }}>{title}</Typography>}
      {sub && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>{sub}</Typography>}
      {children}
    </Box>
  );
}

export default function InspectionReviewPage() {
  const { inspectionId } = useParams();
  const navigate = useNavigate();
  const inspection = detailsData[inspectionId] || Object.values(detailsData)[0];
  const order = queueData.records.map((r) => r.id);
  const index = Math.max(0, order.indexOf(inspection.id));
  const [selectedId, setSelectedId] = useState(null);
  const [decision, setDecision] = useState(null);
  const [comment, setComment] = useState('');
  const [mapOpen, setMapOpen] = useState(false);
  const [overlays, setOverlays] = useState(true);

  const goTo = (i) => navigate(`/inspections/${order[i]}`);
  const summary = useMemo(
    () => `${inspection.priority} priority  ·  ${inspection.findings.length} AI findings  ·  ${inspection.model}`,
    [inspection]
  );

  return (
    <Box sx={{ px: 5, py: 4, maxWidth: 1360 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">Transmission assets&nbsp;&nbsp;/&nbsp;&nbsp;Inspections</Typography>
        <Typography sx={{ fontSize: 11, letterSpacing: '0.14em', color: brand.stone }}>WIREFRAME · EXAMPLE DATA</Typography>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 2 }}>
        <Box>
          <Typography variant="h1" sx={{ fontSize: '1.9rem' }}>Inspection {inspection.id}</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Circuit {inspection.circuit.split(' ')[0]} &nbsp;/&nbsp; Structure {inspection.structure} &nbsp;/&nbsp; {inspection.region}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
          <Link
            component="button"
            underline="hover"
            color="text.primary"
            onClick={() => index > 0 && goTo(index - 1)}
            sx={{ fontWeight: 700, fontSize: 14 }}
          >
            ‹ Previous
          </Link>
          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{index + 1} of {order.length}</Typography>
          <Link
            component="button"
            underline="hover"
            color="text.primary"
            onClick={() => index < order.length - 1 && goTo(index + 1)}
            sx={{ fontWeight: 700, fontSize: 14 }}
          >
            Next ›
          </Link>
        </Box>
      </Box>

      <Link component={RouterLink} to="/inspections" underline="hover" color="text.primary" sx={{ display: 'inline-block', mt: 1.5, fontSize: 14 }}>
        ‹ Back to queue
      </Link>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#EDF1F4', borderRadius: 1.5, px: 2.5, py: 1.5, mt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{inspection.status}</Typography>
          <Typography variant="body2" color="text.secondary">{summary}</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          Captured {new Date(inspection.captured).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, {inspection.captured.slice(11)}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 3, mt: 3, alignItems: 'flex-start', flexDirection: { xs: 'column', lg: 'row' } }}>
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card title="Inspection image" sub={`${inspection.image.file}  ·  ${inspection.image.width} × ${inspection.image.height} px`}>
            <InspectionImageViewer
              findings={overlays ? inspection.findings : []}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Select a defect box to inspect it. Use Fit image to zoom back out. &nbsp;·&nbsp; Photo: Wikimedia Commons (CC BY-SA)
              </Typography>
              <Button size="small" onClick={() => setOverlays((v) => !v)} sx={{ bgcolor: '#EDF1F4', flexShrink: 0, ml: 2 }}>
                AI overlays: {overlays ? 'On' : 'Off'}
              </Button>
            </Box>
          </Card>

          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
            <Card title="Image location" sub="GIS extracted from image metadata" sx={{ flex: 1 }}>
              <Box
                onClick={() => setMapOpen(true)}
                sx={{ mt: 2, height: 180, borderRadius: 1.5, position: 'relative', cursor: 'pointer', overflow: 'hidden', border: `1px solid ${tint.mid}` }}
              >
                <MapContainer
                  key={inspection.id}
                  bounds={L.latLngBounds(
                    [[inspection.gps.lat, inspection.gps.lng], ...(inspection.wildfires || []).map((f) => [f.lat, f.lng])]
                  ).pad(0.15)}
                  style={{ height: '100%', width: '100%' }}
                  zoomControl={false}
                  attributionControl={false}
                  dragging={false}
                  scrollWheelZoom={false}
                  doubleClickZoom={false}
                  touchZoom={false}
                  boxZoom={false}
                  keyboard={false}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  {(inspection.wildfires || []).map((f) => (
                    <Circle
                      key={f.id}
                      center={[f.lat, f.lng]}
                      radius={Math.sqrt((f.sizeHa * 10000) / Math.PI)}
                      pathOptions={{ color: FIRE_STATUS[f.status], weight: 1.5, fillColor: FIRE_STATUS[f.status], fillOpacity: 0.2 }}
                    />
                  ))}
                  <Marker position={[inspection.gps.lat, inspection.gps.lng]} icon={miniStructureIcon}>
                    <Tooltip permanent direction="right" offset={[8, 0]}>
                      <b>{inspection.structure}</b>
                    </Tooltip>
                  </Marker>
                </MapContainer>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                {Math.abs(inspection.gps.lat).toFixed(4)}° N, {Math.abs(inspection.gps.lng).toFixed(4)}° W &nbsp;·&nbsp;
                <Link component="button" underline="hover" onClick={() => setMapOpen(true)} sx={{ fontWeight: 700 }}>
                  Open map <OpenInNewIcon sx={{ fontSize: 12, verticalAlign: 'middle' }} />
                </Link>
              </Typography>
            </Card>

            <Card title="Capture details" sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
                {[
                  ['Asset', inspection.asset],
                  ['Circuit', inspection.circuit],
                  ['Region', inspection.region],
                  ['Survey', inspection.survey],
                  ['Image', inspection.image.index],
                ].map(([k, v]) => (
                  <Box key={k} sx={{ display: 'flex', gap: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ width: 64 }}>{k}</Typography>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{v}</Typography>
                  </Box>
                ))}
              </Box>
            </Card>
          </Box>

          <Link component={RouterLink} to="/inspections" underline="hover" color="text.primary" sx={{ fontSize: 14 }}>
            ‹ Back to queue
          </Link>
        </Box>

        <Box sx={{ flex: '0 0 380px', maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card title={`AI findings (${inspection.findings.length})`} sub="Select a finding to focus the image.">
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
              {inspection.findings.map((d) => (
                <Box
                  key={d.id}
                  onClick={() => setSelectedId(d.id)}
                  sx={{
                    border: `1px solid ${d.id === selectedId ? brand.sea : tint.mid}`,
                    boxShadow: d.id === selectedId ? `0 0 0 1px ${brand.sea}` : 'none',
                    borderRadius: 1.5, p: 1.75, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 1.5,
                  }}
                >
                  <Typography color="text.secondary" sx={{ fontWeight: 700, fontSize: 14 }}>{d.id}</Typography>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{d.defect}</Typography>
                    <Typography variant="body2" color="text.secondary">{d.confidence}% confidence · {d.priority} priority</Typography>
                  </Box>
                  <ArrowForwardIcon fontSize="small" sx={{ color: brand.stone }} />
                </Box>
              ))}
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>AI suggests require inspector validation.</Typography>
          </Card>

          <Card title="Inspection decision" sub="Does the AI output match the image?">
            <Typography variant="body2" sx={{ mt: 2, mb: 1, fontWeight: 700 }}>Decision *</Typography>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              {['Approve', 'Disapprove'].map((opt) => (
                <Box
                  key={opt}
                  onClick={() => setDecision(opt)}
                  sx={{
                    flex: 1, display: 'flex', alignItems: 'center', gap: 0.5, border: `1px solid ${tint.mid}`,
                    borderRadius: 1.5, px: 1, cursor: 'pointer',
                    bgcolor: decision === opt ? '#EDF6F9' : '#fff',
                    borderColor: decision === opt ? brand.sea : tint.mid,
                  }}
                >
                  <Radio checked={decision === opt} size="small" />
                  <Typography sx={{ fontSize: 14 }}>{opt}</Typography>
                </Box>
              ))}
            </Box>
            <Typography variant="body2" sx={{ mt: 2.5, mb: 1, fontWeight: 700 }}>Feedback / comment</Typography>
            <TextField
              multiline
              minRows={4}
              fullWidth
              placeholder="Describe your findings, corrections, or reason for disapproval…"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>Required when disapproving.</Typography>
            <Box sx={{ display: 'flex', gap: 1.5, mt: 2 }}>
              <Button variant="outlined">Save draft</Button>
              <Button variant="contained" endIcon={<ArrowForwardIcon />} sx={{ flex: 1 }}>Submit &amp; next</Button>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>Decision is saved with inspector and timestamp.</Typography>
          </Card>
        </Box>
      </Box>

      <Divider sx={{ mt: 4, borderColor: tint.mid }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 2 }}>
        <Link component={RouterLink} to="/inspections" underline="hover" color="text.primary" sx={{ fontSize: 14 }}>
          ‹ Back to queue
        </Link>
        <Typography variant="body2" color="text.secondary">Review each AI finding before submitting your inspection decision.</Typography>
      </Box>

      <MapDialog open={mapOpen} onClose={() => setMapOpen(false)} inspection={inspection} />
    </Box>
  );
}

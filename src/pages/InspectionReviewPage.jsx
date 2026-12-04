import { useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import L from 'leaflet';
import LeafletMap, { esc } from '../components/LeafletMap';
import MapDialog, { FIRE_STATUS } from '../components/MapDialog';
import InspectionImageViewer from '../components/InspectionImageViewer';
import { brand, cav, cavText, tint, wash } from '../colors';
import PageHeader from '../components/PageHeader';
import Surface from '../components/Surface';
import detailsData from '../data/inspection-details.json';
import queueData from '../data/inspections.json';

const photoCtx = require.context('../assets/photos', false, /\.jpg$/);

const miniStructureIcon = L.divIcon({
  className: '',
  html: `<div style="width:12px;height:12px;border-radius:50%;background:${brand.spruce};
    border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);transform:translate(-50%,-50%)"></div>`,
  iconSize: [0, 0],
});

export const labelName = (l) =>
  ({ Wishbone: 'Wishbone insulator', String: 'Insulator string', Pole: 'Pole', Crossarm: 'Crossarm' })[l] || l;

// Feedback options per the AI review spec (feedback_options.md)
const FEEDBACK_OPTIONS = [
  { value: 'wrong_defect', label: 'Wrong defect level — box is on a component but the defect/CAV level is incorrect' },
  { value: 'misplaced_box', label: 'Bounding box misplaced — no component at this location' },
];

function Card({ title, sub, children, sx }) {
  return (
    <Surface sx={{ p: 2.5, ...sx }}>
      {title && <Typography variant="h2" component="h2">{title}</Typography>}
      {sub && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{sub}</Typography>}
      {children}
    </Surface>
  );
}

export default function InspectionReviewPage() {
  const { inspectionId } = useParams();
  const navigate = useNavigate();
  const inspection = detailsData[inspectionId] || Object.values(detailsData)[0];
  const order = queueData.records.map((r) => r.id);
  const index = Math.max(0, order.indexOf(inspection.id));

  const [imageIdx, setImageIdx] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [decisions, setDecisions] = useState({});
  const [drawMode, setDrawMode] = useState(false);
  const [added, setAdded] = useState([]);
  const [mapOpen, setMapOpen] = useState(false);
  const [overlays, setOverlays] = useState(true);

  const images = inspection.images || [];
  const image = images[imageIdx];
  const detections = image?.detections || [];
  const totalDetections = images.reduce((a, im) => a + im.detections.length, 0);

  const goTo = (i) => navigate(`/inspections/${order[i]}`);

  const changeImage = (i) => {
    setImageIdx(Math.max(0, Math.min(images.length - 1, i)));
    setSelectedId(null);
  };

  const setFindingDecision = (detId, value) =>
    setDecisions((prev) => ({ ...prev, [detId]: { ...prev[detId], decision: value } }));
  const setFindingFeedback = (detId, value) =>
    setDecisions((prev) => ({ ...prev, [detId]: { ...prev[detId], feedback: value } }));

  const reviewedCount = images.reduce(
    (a, im) => a + im.detections.filter((det) => decisions[`${im.file}:${det.id}`]?.decision).length,
    0
  );
  const detKey = (det) => `${image.file}:${det.id}`;
  const addedOnImage = added.filter((a) => a.imageFile === image.file);
  const allCount = detections.length + addedOnImage.length;

  const handleDrawBox = (rect) => {
    const n = added.length + 1;
    setAdded((prev) => [
      ...prev,
      { id: `M${n}`, shortId: `M${n}`, imageFile: image.file, rect, label: null },
    ]);
    setDrawMode(false);
  };
  const setAddedLabel = (id, label) =>
    setAdded((prev) => prev.map((a) => (a.id === id ? { ...a, label } : a)));
  const removeAdded = (id) =>
    setAdded((prev) => prev.filter((a) => a.id !== id));

  const summary = useMemo(
    () => `Worst condition: CAV ${inspection.worstCav}  ·  ${totalDetections} AI detections across ${images.length} images  ·  ${inspection.model}`,
    [inspection, totalDetections, images.length]
  );

  const submit = () => {
    if (index < order.length - 1) goTo(index + 1);
    else navigate('/', { state: { showQueue: true } });
  };

  return (
    <Box sx={{ px: 5, py: 4, maxWidth: 1360 }}>
      <PageHeader
        trail={<>Transmission assets&nbsp;&nbsp;/&nbsp;&nbsp;Inspections</>}
        title={`Inspection ${inspection.id}`}
        subtitle={<>Circuit {inspection.circuit.split(' ')[0]} &nbsp;/&nbsp; Structure {inspection.structure} &nbsp;/&nbsp; {inspection.region}</>}
        action={
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Button size="small" variant="outlined" startIcon={<ChevronLeftIcon />} disabled={index === 0} onClick={() => goTo(index - 1)}>
              Previous
            </Button>
            <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{index + 1} of {order.length}</Typography>
            <Button size="small" variant="outlined" endIcon={<ChevronRightIcon />} disabled={index === order.length - 1} onClick={() => goTo(index + 1)}>
              Next
            </Button>
          </Box>
        }
      />

      <Link component={RouterLink} to="/" state={{ showQueue: true }} sx={{ display: 'inline-block', fontSize: 14, color: 'primary.main' }}>
        ‹ Back to queue
      </Link>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: wash.spruce, borderRadius: 2, px: 2.5, py: 1.5, mt: 2, flexWrap: 'wrap', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Chip label={inspection.status} size="small" sx={{ bgcolor: brand.spruce, color: '#fff' }} />
          <Typography variant="body2" color="text.secondary">{summary}</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          Inspected {inspection.inspectedDate?.slice(0, 10)} · Source: {inspection.source}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 3, mt: 3, alignItems: 'flex-start', flexDirection: { xs: 'column', lg: 'row' } }}>
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card
            title="Inspection images"
            sub={image ? `${image.file}  ·  ${image.width} × ${image.height} px  ·  Image ${imageIdx + 1} of ${images.length}` : ''}
          >
            <InspectionImageViewer
              key={image?.file}
              image={image}
              detections={overlays ? detections : []}
              selectedId={selectedId}
              onSelect={setSelectedId}
              drawMode={drawMode}
              addedBoxes={addedOnImage}
              onDrawBox={handleDrawBox}
            />
            <Box sx={{ display: 'flex', gap: 1, mt: 2, alignItems: 'center' }}>
              <IconButton size="small" onClick={() => changeImage(imageIdx - 1)} disabled={imageIdx === 0} sx={{ border: `1px solid ${brand.sand}`, bgcolor: '#fff' }} aria-label="Previous image">
                <ChevronLeftIcon fontSize="small" />
              </IconButton>
              <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.5, flex: 1 }}>
                {images.map((im, i) => (
                  <Box
                    key={im.file}
                    component="button"
                    type="button"
                    aria-label={`Show image ${i + 1} of ${images.length}`}
                    aria-pressed={i === imageIdx}
                    onClick={() => changeImage(i)}
                    sx={{
                      flexShrink: 0,
                      width: 96,
                      height: 64,
                      borderRadius: 1,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      p: 0,
                      bgcolor: 'transparent',
                      opacity: i === imageIdx ? 1 : 0.75,
                      '&:hover': { opacity: 1 },
                      border: `2px solid ${i === imageIdx ? brand.sea : 'transparent'}`,
                      boxShadow: i === imageIdx ? `0 0 0 1px ${brand.sea}` : `0 0 0 1px ${tint.mid}`,
                    }}
                  >
                    <Box component="img" src={photoCtx(`./${im.file}`)} alt={im.file} sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </Box>
                ))}
              </Box>
              <IconButton size="small" onClick={() => changeImage(imageIdx + 1)} disabled={imageIdx === images.length - 1} sx={{ border: `1px solid ${brand.sand}`, bgcolor: '#fff' }} aria-label="Next image">
                <ChevronRightIcon fontSize="small" />
              </IconButton>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
              <Typography variant="body2" color="text.secondary">
                Select a detection box to inspect it, or a thumbnail to switch images. Use Fit image to zoom back out.
              </Typography>
              <Button size="small" variant="outlined" onClick={() => setOverlays((v) => !v)} sx={{ flexShrink: 0, ml: 2 }}>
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
                <LeafletMap
                  label="Image location preview map"
                  resetKey={inspection.id}
                  bounds={L.latLngBounds(
                    [[inspection.gps.lat, inspection.gps.lng], ...(inspection.wildfires || []).map((f) => [f.lat, f.lng])]
                  ).pad(0.15)}
                  options={{
                    zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false,
                    doubleClickZoom: false, touchZoom: false, boxZoom: false, keyboard: false,
                  }}
                  setup={(map) => {
                    (inspection.wildfires || []).forEach((f) => {
                      L.circle([f.lat, f.lng], {
                        radius: Math.sqrt((f.sizeHa * 10000) / Math.PI),
                        color: FIRE_STATUS[f.status], weight: 1.5, fillColor: FIRE_STATUS[f.status], fillOpacity: 0.2,
                      }).addTo(map);
                    });
                    L.marker([inspection.gps.lat, inspection.gps.lng], { icon: miniStructureIcon, interactive: false })
                      .bindTooltip(`<b>${esc(inspection.structure)}</b>`, { permanent: true, direction: 'right', offset: [8, 0] })
                      .addTo(map);
                  }}
                />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                {Math.abs(inspection.gps.lat).toFixed(4)}° N, {Math.abs(inspection.gps.lng).toFixed(4)}° W &nbsp;·&nbsp;
                <Link component="button" onClick={() => setMapOpen(true)} sx={{ fontWeight: 700 }}>
                  Open map <OpenInNewIcon sx={{ fontSize: 12, verticalAlign: 'middle' }} />
                </Link>
              </Typography>
            </Card>

            <Card title="Capture details" sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, mt: 2 }}>
                {[
                  ['Asset', inspection.asset],
                  ['Circuit', inspection.circuit],
                  ['Style', inspection.style],
                  ['Structure UID', inspection.structureUid],
                  ['Region', inspection.region],
                  ['Unit', inspection.unit],
                  ['Height', `${inspection.heightFt} ft`],
                  ['Access type', inspection.accessType],
                  ['Inspection type', inspection.inspectionType],
                  ['Survey', inspection.survey],
                  ['Work due', inspection.workDueDate],
                  ['Images', `${imageIdx + 1} of ${images.length} for this record`],
                ].map(([k, v]) => (
                  <Box key={k} sx={{ display: 'flex', gap: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ width: 110 }}>{k}</Typography>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{v}</Typography>
                  </Box>
                ))}
                {inspection.accessNote && (
                  <Typography sx={{ fontSize: 14, fontWeight: 700, color: brand.spruce }}>{inspection.accessNote}</Typography>
                )}
              </Box>
            </Card>
          </Box>

          <Link component={RouterLink} to="/" state={{ showQueue: true }} sx={{ fontSize: 14, color: 'primary.main' }}>
            ‹ Back to queue
          </Link>
        </Box>

        <Box sx={{ flex: '0 0 380px', maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card title={`AI findings (${allCount})`} sub={`Detections on image ${imageIdx + 1} of ${images.length}. Select a finding to focus the image.`}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
              {detections.map((det) => {
                const st = decisions[detKey(det)] || {};
                return (
                  <Box
                    key={det.id}
                    sx={{
                      border: `1px solid ${det.id === selectedId ? brand.sea : tint.mid}`,
                      boxShadow: det.id === selectedId ? `0 0 0 1px ${brand.sea}` : 'none',
                      borderRadius: 1.5, p: 1.75, bgcolor: det.id === selectedId ? wash.tide : '#fff',
                      transition: 'background-color .15s, border-color .15s',
                    }}
                  >
                    <Box onClick={() => setSelectedId(det.id)} sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography color="text.secondary" sx={{ fontWeight: 700, fontSize: 14 }}>{det.id}</Typography>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{labelName(det.label)}</Typography>
                          <Chip
                            label={`CAV ${det.cav}`}
                            size="small"
                            sx={{ height: 22, fontWeight: 700, fontSize: 12, bgcolor: cav[det.cav], color: cavText[det.cav] }}
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {Math.round(det.score * 100)}% confidence
                        </Typography>
                      </Box>
                      <ArrowForwardIcon fontSize="small" sx={{ color: brand.stone }} />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, mt: 1.25 }}>
                      {['Approve', 'Disapprove'].map((opt) => (
                        <Button
                          key={opt}
                          size="small"
                          variant={st.decision === opt ? 'contained' : 'outlined'}
                          color={opt === 'Approve' ? 'primary' : 'inherit'}
                          onClick={() => setFindingDecision(detKey(det), opt)}
                          sx={{ flex: 1, py: 0.5, fontSize: 13 }}
                        >
                          {opt}
                        </Button>
                      ))}
                    </Box>
                    {st.decision === 'Disapprove' && (
                      <Select
                        size="small"
                        fullWidth
                        displayEmpty
                        value={st.feedback || ''}
                        onChange={(e) => setFindingFeedback(detKey(det), e.target.value)}
                        renderValue={(v) => v ? FEEDBACK_OPTIONS.find((o) => o.value === v)?.label : 'Feedback on this finding…'}
                        sx={{ mt: 1 }}
                      >
                        {FEEDBACK_OPTIONS.map((o) => (
                          <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                        ))}
                      </Select>
                    )}
                  </Box>
                );
              })}
              {addedOnImage.map((a) => (
                <Box key={a.id} sx={{ border: `1px dashed ${brand.grass}`, borderRadius: 1.5, p: 1.75, bgcolor: `${brand.moss}33` }}>
                  <Box onClick={() => setSelectedId(a.id)} sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ bgcolor: brand.grass, color: '#fff', fontSize: 12, fontWeight: 700, px: 0.8, py: 0.3, borderRadius: 0.75 }}>
                      {a.shortId}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{a.label || 'Unclassified component'}</Typography>
                      <Typography variant="body2" color="text.secondary">Missed by model · added by inspector</Typography>
                    </Box>
                  </Box>
                  <Select
                    size="small"
                    fullWidth
                    displayEmpty
                    value={a.label || ''}
                    onChange={(e) => setAddedLabel(a.id, e.target.value)}
                    renderValue={(v) => v || 'Asset type *'}
                    sx={{ mt: 1.25, bgcolor: '#fff' }}
                  >
                    {['Pole', 'Crossarm', 'Insulator string', 'Wishbone insulator', 'Other'].map((o) => (
                      <MenuItem key={o} value={o}>{o}</MenuItem>
                    ))}
                  </Select>
                  <Button size="small" onClick={() => removeAdded(a.id)} sx={{ mt: 0.5, fontSize: 12, color: 'text.secondary' }}>
                    Remove
                  </Button>
                </Box>
              ))}
            </Box>
            <Button
              fullWidth
              variant={drawMode ? 'contained' : 'outlined'}
              color={drawMode ? 'primary' : 'inherit'}
              onClick={() => setDrawMode((v) => !v)}
              sx={{ mt: 1.5, borderStyle: 'dashed' }}
            >
              {drawMode ? 'Cancel — drawing a box…' : '+ Add missed component'}
            </Button>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>Review each AI detection before submitting your inspection decision.</Typography>
          </Card>

          <Card title="Inspection decision">
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {reviewedCount} of {totalDetections} findings reviewed across {images.length} images.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, mt: 2 }}>
              <Button variant="outlined">Save draft</Button>
              <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={submit} sx={{ flex: 1 }}>Submit &amp; next</Button>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>Decision is saved with inspector and timestamp.</Typography>
          </Card>
        </Box>
      </Box>

      <Divider sx={{ mt: 4, borderColor: tint.mid }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 2 }}>
        <Link component={RouterLink} to="/" state={{ showQueue: true }} sx={{ fontSize: 14, color: 'primary.main' }}>
          ‹ Back to queue
        </Link>
        <Typography variant="body2" color="text.secondary">Review each AI detection before submitting your inspection decision.</Typography>
      </Box>

      <MapDialog open={mapOpen} onClose={() => setMapOpen(false)} inspection={inspection} detections={detections} />
    </Box>
  );
}

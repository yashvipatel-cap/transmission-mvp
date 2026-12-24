import { useEffect, useMemo, useRef, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MuiTooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckIcon from '@mui/icons-material/Check';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import L from 'leaflet';
import LeafletMap, { esc } from '../components/LeafletMap';
import MapDialog, { FIRE_STATUS } from '../components/MapDialog';
import InspectionImageViewer from '../components/InspectionImageViewer';
import { accent, bg, border, cav, cavBorder, cavText, telemetryFont } from '../colors';
import PageHeader from '../components/PageHeader';
import Surface from '../components/Surface';
import ExportButton from '../components/ExportButton';
import { ASSET_TYPES, allConditions, detailsData } from '../data/insulator-data';
import { STATUS, saveReview, useRecords, useReviews } from '../data/review-store';
import { ROLES, useRole } from '../role';

const photoCtx = require.context('../assets/photos', false, /\.jpg$/);

const miniStructureIcon = L.divIcon({
  className: '',
  html: `<div style="width:12px;height:12px;border-radius:50%;background:${accent.cyan};
    border:3px solid #fff;box-shadow:0 0 0 3px ${accent.cyanSoft},0 0 10px rgba(56,189,248,.6);transform:translate(-50%,-50%)"></div>`,
  iconSize: [0, 0],
});

export const labelName = (l) =>
  ({ Insulator: 'Insulator', Wishbone: 'Wishbone insulator', String: 'Insulator string', Pole: 'Pole', Crossarm: 'Crossarm' })[l] || l;

// The three inspector actions per finding (maps to the AI feedback spec: correct / wrong defect / wrong box).
const FINDING_ACTIONS = [
  { value: 'Confirm', label: 'Confirm', title: 'Totally agree with this finding', color: accent.emerald, soft: accent.emeraldSoft, onColor: '#04121A', grow: 1 },
  { value: 'Edit', label: 'Edit', title: 'The finding is real, but the condition and CAV are not fully accurate', color: accent.sky, soft: accent.cyanSoft, onColor: '#04121A', grow: 0.75 },
  { value: 'Reject', label: 'Not a finding', title: 'The finding does not exist or the bounding box is wrong', color: accent.crimson, soft: accent.crimsonSoft, onColor: '#FFFFFF', grow: 1.5 },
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

// Keyed by inspection so each record starts from its own saved review.
export default function InspectionReviewPage() {
  const { inspectionId } = useParams();
  return <ReviewBody key={inspectionId} inspectionId={inspectionId} />;
}

function ReviewBody({ inspectionId }) {
  const navigate = useNavigate();
  const { role } = useRole();
  const records = useRecords();
  const savedReviews = useReviews();
  const inspection = detailsData[inspectionId] || Object.values(detailsData)[0];
  const order = records.map((r) => r.id);
  const index = Math.max(0, order.indexOf(inspection.id));
  const status = records.find((r) => r.id === inspection.id)?.status || inspection.status;
  const approved = status === STATUS.APPROVED;
  // One and done: once approved, only a super reviewer can change the result (audit / override).
  const locked = approved && role !== 'super';
  const saved = savedReviews[inspection.id];

  const [imageIdx, setImageIdx] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [decisions, setDecisions] = useState(saved?.decisions || {});
  const [drawMode, setDrawMode] = useState(false);
  const [added, setAdded] = useState(saved?.added || []);
  const [mapOpen, setMapOpen] = useState(false);
  const [overlays, setOverlays] = useState(true);

  const images = inspection.images || [];
  const image = images[imageIdx];
  const detections = image?.detections || [];
  const totalDetections = images.reduce((a, im) => a + im.detections.length, 0);

  const goTo = (i) => navigate(`/inspections/${order[i]}`);

  // When a finding is selected (e.g. by clicking its box on the image), bring its card into view in the findings list.
  const listRef = useRef(null);
  const [selectTick, setSelectTick] = useState(0); // bumps on every click on the image so re-clicking re-scrolls
  const selectOnImage = (id) => { setSelectedId(id); setSelectTick((t) => t + 1); };
  useEffect(() => {
    const list = listRef.current;
    if (!selectedId || !list) return;
    const el = list.querySelector(`[data-finding-id="${CSS.escape(String(selectedId))}"]`);
    if (!el) return;
    if (list.scrollHeight > list.clientHeight + 1) {
      const lr = list.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      if (er.top < lr.top || er.height > lr.height) list.scrollTop += er.top - lr.top - 4;
      else if (er.bottom > lr.bottom) list.scrollTop += er.bottom - lr.bottom + 4;
    } else {
      el.scrollIntoView({ block: 'nearest' }); // stacked layout: the page itself scrolls
    }
  }, [selectedId, selectTick]);

  const changeImage = (i) => {
    setImageIdx(Math.max(0, Math.min(images.length - 1, i)));
    setSelectedId(null);
  };

  const setFindingDecision = (detId, value) =>
    setDecisions((prev) => ({ ...prev, [detId]: { ...prev[detId], decision: value } }));
  // Inspector edit of the AI's condition; the CAV follows the chosen condition.
  const setFindingCondition = (detId, value) =>
    setDecisions((prev) => ({ ...prev, [detId]: { ...prev[detId], conditionId: value || undefined } }));
  const effective = (det) => {
    const d = decisions[`${image.file}:${det.id}`];
    const edited = d?.decision === 'Edit' && allConditions.find((c) => c.id === d.conditionId);
    return edited ? { condition: edited.condition, cav: edited.cav, edited: true } : { condition: det.condition, cav: det.cav, edited: false };
  };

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
      { id: `M${n}`, shortId: `M${n}`, imageFile: image.file, rect, label: 'Insulator' },
    ]);
    setDrawMode(false);
  };
  const setAddedCondition = (id, conditionId) => {
    const condition = allConditions.find((item) => item.id === conditionId);
    setAdded((prev) => prev.map((a) => (a.id === id ? { ...a, conditionId, condition: condition.condition, cav: condition.cav } : a)));
  };
  // Changing the component type clears the condition, since each type has its own catalog.
  const setAddedType = (id, label) =>
    setAdded((prev) => prev.map((a) => (a.id === id ? { ...a, label, conditionId: undefined, condition: undefined, cav: undefined } : a)));
  const removeAdded = (id) =>
    setAdded((prev) => prev.filter((a) => a.id !== id));

  const summary = useMemo(
    () => `Worst condition: CAV ${inspection.worstCav}  ·  ${totalDetections} AI detections across ${images.length} images  ·  ${inspection.model.toUpperCase()}`,
    [inspection, totalDetections, images.length]
  );

  // An inspector must decide every finding before approving. Already-approved records count as confirmed,
  // so a super reviewer can override a single finding without re-deciding the rest.
  const editMissing = images.some((im) =>
    im.detections.some((det) => {
      const d = decisions[`${im.file}:${det.id}`];
      return d?.decision === 'Edit' && !d.conditionId;
    })
  );
  const incomplete = (!approved && reviewedCount < totalDetections) || editMissing || added.some((a) => !a.conditionId);

  // Approve = confirm the review; the inspection moves to Approved. There is no draft state.
  // A super reviewer override saves the same way and replaces the previous result.
  const approve = () => {
    saveReview(inspection.id, { status: STATUS.APPROVED, decisions, added });
    const next = order.slice(index + 1).find((id) => records.find((r) => r.id === id)?.status === STATUS.SUBMITTED);
    if (next) navigate(`/inspections/${next}`);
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

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: bg.panel, border: `1px solid ${border.default}`, borderRadius: 2, px: 2.5, py: 1.5, mt: 2, flexWrap: 'wrap', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box
            component="span"
            sx={{
              display: 'inline-flex', alignItems: 'center', gap: 1, px: 1.25, py: 0.5, borderRadius: 4,
              bgcolor: accent.cyanSoft, border: `1px solid ${border.cyan}`, color: accent.sky,
              fontFamily: telemetryFont, fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
            }}
          >
            <Box
              component="span"
              sx={{
                width: 6, height: 6, borderRadius: '50%', bgcolor: accent.cyan,
                animation: 'statusPulse 1.6s ease-in-out infinite',
                '@keyframes statusPulse': { '0%,100%': { opacity: 1, boxShadow: '0 0 0 0 rgba(6,182,212,0.5)' }, '50%': { opacity: 0.5, boxShadow: '0 0 0 4px rgba(6,182,212,0.15)' } },
              }}
            />
            {status.toUpperCase()}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontFamily: telemetryFont, fontSize: 12 }}>{summary}</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ fontFamily: telemetryFont, fontSize: 12 }}>
          Inspected {inspection.inspectedDate?.slice(0, 10)} · Source: {inspection.source}
        </Typography>
      </Box>

      {approved && (
        <Box role="status" sx={{ mt: 2, px: 2.5, py: 1.5, borderRadius: 2, bgcolor: accent.emeraldSoft, border: `1px solid color-mix(in srgb, ${accent.emerald} 45%, transparent)` }}>
          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
            Approved{locked ? ' — locked' : ''}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {locked
              ? 'This inspection has been reviewed once and is final for the inspector. A super reviewer can audit or override it.'
              : `${ROLES.super.label} mode: you can audit this result and override it. Saving replaces the previous review.`}
          </Typography>
        </Box>
      )}

      <Box sx={{ display: 'flex', gap: 3, mt: 3, alignItems: { xs: 'flex-start', lg: 'stretch' }, flexDirection: { xs: 'column', lg: 'row' } }}>
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card
            title="Inspection images"
            sub={
              image && (
                <Box component="span" sx={{ fontFamily: telemetryFont, fontSize: 12 }}>
                  {image.file} · {image.width} × {image.height} px · Image {imageIdx + 1} of {images.length}
                </Box>
              )
            }
          >
            <InspectionImageViewer
              key={image?.file}
              image={image}
              detections={overlays ? detections : []}
              selectedId={selectedId}
              onSelect={selectOnImage}
              drawMode={drawMode}
              addedBoxes={addedOnImage}
              onDrawBox={handleDrawBox}
            />
            <Box sx={{ display: 'flex', gap: 1, mt: 2, alignItems: 'center' }}>
              <IconButton size="small" onClick={() => changeImage(imageIdx - 1)} disabled={imageIdx === 0} sx={{ border: `1px solid ${border.default}`, bgcolor: bg.card }}>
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
                      border: `2px solid ${i === imageIdx ? accent.cyan : 'transparent'}`,
                      boxShadow: i === imageIdx ? `0 0 0 1px ${accent.cyan}` : `0 0 0 1px ${border.default}`,
                    }}
                  >
                    <Box component="img" src={photoCtx(`./${im.file}`)} alt={im.file} sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </Box>
                ))}
              </Box>
              <IconButton size="small" onClick={() => changeImage(imageIdx + 1)} disabled={imageIdx === images.length - 1} sx={{ border: `1px solid ${border.default}`, bgcolor: bg.card }} aria-label="Next image">
                <ChevronRightIcon fontSize="small" />
              </IconButton>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
              <Typography variant="body2" color="text.secondary">
                Select an insulator or crossarm box to inspect its condition and CAV; click the selected box again to hide or show it. Use Fit image to zoom back out.
              </Typography>
              <Button
                size="small"
                variant="outlined"
                onClick={() => setOverlays((v) => !v)}
                sx={{
                  flexShrink: 0, ml: 2, fontFamily: telemetryFont, fontSize: 11, letterSpacing: '0.04em',
                  color: overlays ? accent.sky : 'text.secondary', borderColor: overlays ? border.cyan : border.default,
                  bgcolor: overlays ? accent.cyanSoft : 'transparent',
                  '&:hover': { borderColor: accent.sky, bgcolor: accent.cyanSoft },
                }}
              >
                <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', mr: 1, bgcolor: overlays ? accent.cyan : 'text.secondary', boxShadow: overlays ? `0 0 6px ${accent.sky}` : 'none' }} />
                AI overlays: {overlays ? 'On' : 'Off'}
              </Button>
            </Box>
          </Card>


          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
            <Card title="Image location" sub="GIS extracted from image metadata" sx={{ flex: 1 }}>
              <Box
                onClick={() => setMapOpen(true)}
                sx={{ mt: 2, height: 180, borderRadius: 1.5, position: 'relative', cursor: 'pointer', overflow: 'hidden', border: `1px solid ${border.default}` }}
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
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, fontFamily: telemetryFont, fontSize: 12 }}>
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
                    <Typography sx={{ fontWeight: 700, fontSize: 13, fontFamily: telemetryFont }}>{v}</Typography>
                  </Box>
                ))}
                {inspection.accessNote && (
                  <Typography sx={{ fontSize: 14, fontWeight: 700, color: accent.sky }}>{inspection.accessNote}</Typography>
                )}
              </Box>
            </Card>
          </Box>

          <Link component={RouterLink} to="/" state={{ showQueue: true }} sx={{ fontSize: 14, color: 'primary.main' }}>
            ‹ Back to queue
          </Link>
        </Box>

        {/* On wide screens this column is exactly as tall as the left column (the inner box is absolutely positioned),
            so the findings list runs down to the bottom of the page and scrolls only if it needs more room. */}
        <Box sx={{ flex: { xs: '0 1 auto', lg: '0 0 380px' }, width: { xs: '100%', lg: 380 }, minWidth: 0, maxWidth: '100%', position: 'relative' }}>
        <Box sx={{
          overflowWrap: 'anywhere', display: 'flex', flexDirection: 'column', gap: 3,
          position: { xs: 'static', lg: 'absolute' }, inset: { lg: 0 },
        }}>
          <Card sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: '1 1 auto' }} title={
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
              AI findings ({allCount})
              <MuiTooltip
                arrow
                enterTouchDelay={0}
                slotProps={{ tooltip: { sx: { maxWidth: 560, bgcolor: bg.card, color: 'text.primary', p: 2, boxShadow: 6, border: `1px solid ${border.strong}` } } }}
                title={
                  <Box>
                    <Typography sx={{ fontWeight: 700, mb: 1 }}>Condition → CAV</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>CAV comes from the condition, not the AI score. A is best; E is worst. Ranges require severity assessment.</Typography>
                    <Box sx={{ maxHeight: 340, overflowY: 'auto' }}>
                      <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, '& th, & td': { p: 0.75, textAlign: 'left', borderBottom: `1px solid ${border.default}` }, '& th': { position: 'sticky', top: 0, bgcolor: bg.card } }}>
                        <thead><tr><th>Condition category</th><th>CAV</th></tr></thead>
                        {Object.values(ASSET_TYPES).map((type) => (
                          <tbody key={type.label}>
                            <tr><td colSpan={2} style={{ fontWeight: 700, color: accent.sky }}>{type.label}</td></tr>
                            {type.catalog.conditions.map((item) => (
                              <tr key={item.id}><td>{item.condition}</td><td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{item.cav}</td></tr>
                            ))}
                          </tbody>
                        ))}
                      </Box>
                    </Box>
                  </Box>
                }
              >
                <IconButton size="small" aria-label="Condition and CAV reference" sx={{ p: 0.25 }}>
                  <Box component="span" sx={{ width: 18, height: 18, border: '1.5px solid currentColor', borderRadius: '50%', fontSize: 12, lineHeight: '16px', fontWeight: 700 }}>?</Box>
                </IconButton>
              </MuiTooltip>
            </Box>
          } sub={`Detections on image ${imageIdx + 1} of ${images.length}. Select a finding to focus the image.`}>
            <Box ref={listRef} sx={{ flex: '1 1 auto', minHeight: 0, overflowY: { lg: 'auto' }, mt: 2, pr: { lg: 0.5 }, mr: { lg: -0.5 } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {detections.map((det) => {
                const st = decisions[detKey(det)] || {};
                const eff = effective(det);
                return (
                  <Box
                    key={det.id}
                    data-finding-id={det.id}
                    sx={{
                      position: 'relative', overflow: 'hidden',
                      border: `1px solid ${det.id === selectedId ? border.cyan : border.default}`,
                      borderRadius: 1.5, p: 1.75, bgcolor: det.id === selectedId ? bg.hover : bg.card,
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
                      transition: 'background-color .15s, border-color .15s',
                      ...(det.id === selectedId && {
                        '&::before': { content: '""', position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, bgcolor: accent.sky },
                      }),
                    }}
                  >
                    <Box onClick={() => setSelectedId(det.id)} sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography color="text.secondary" sx={{ fontWeight: 700, fontSize: 13, fontFamily: telemetryFont }}>{det.id}</Typography>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{labelName(det.label)}</Typography>
                        <Box component="ul" sx={{ m: 0, mt: 0.75, pl: 2, fontSize: 13, lineHeight: 1.7 }}>
                          <li>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <b>AI score:</b>
                              <Box component="span" sx={{ width: 48, height: 4, borderRadius: 2, bgcolor: 'var(--track)', flexShrink: 0 }}>
                                <Box sx={{ width: `${Math.round(det.score * 100)}%`, height: '100%', borderRadius: 2, bgcolor: accent.cyan }} />
                              </Box>
                              <Box component="span" sx={{ fontFamily: telemetryFont, fontSize: 12 }}>{(det.score * 100).toFixed(1)}%</Box>
                            </Box>
                          </li>
                          <li><b>Condition category:</b> {eff.condition}{eff.edited && <Box component="span" sx={{ color: accent.sky, fontWeight: 700 }}> (edited)</Box>}</li>
                          <li>
                            <b>CAV score:</b>{' '}
                            <Box component="span" sx={{ bgcolor: cav[eff.cav], color: cavText[eff.cav], border: `1px solid ${cavBorder[eff.cav]}`, px: 0.75, borderRadius: 0.5, fontWeight: 700, fontSize: 12 }}>{eff.cav}</Box>
                          </li>
                        </Box>
                      </Box>
                      <ArrowForwardIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, mt: 1.25 }}>
                      {FINDING_ACTIONS.map(({ value, label, title, color, soft, onColor, grow }) => {
                        const active = st.decision === value;
                        return (
                          <Button
                            key={value}
                            size="small"
                            variant={active ? 'contained' : 'outlined'}
                            disabled={locked}
                            title={title}
                            aria-pressed={active}
                            onClick={() => setFindingDecision(detKey(det), value)}
                            startIcon={active ? <CheckIcon sx={{ fontSize: 14 }} /> : null}
                            sx={active ? {
                              // Selected: solid fill so the choice is obvious at a glance. Stays on one line like the unselected buttons.
                              flex: `${grow} 1 0`, minWidth: 0, whiteSpace: 'nowrap', py: 0.5, px: 0.5, fontSize: 12.5, fontWeight: 700, bgcolor: color, color: onColor, boxShadow: 'none',
                              '& .MuiButton-startIcon': { mr: 0.25, ml: 0 },
                              border: `1px solid ${color}`, '&:hover': { bgcolor: color, boxShadow: 'none' },
                              '&.Mui-disabled': { bgcolor: color, color: onColor, opacity: 0.85 },
                            } : {
                              flex: `${grow} 1 0`, minWidth: 0, whiteSpace: 'nowrap', py: 0.5, px: 0.5, fontSize: 12.5, color, opacity: st.decision ? 0.6 : 1,
                              borderColor: `color-mix(in srgb, ${color} 45%, transparent)`, '&:hover': { borderColor: color, bgcolor: soft, opacity: 1 },
                            }}
                          >
                            {label}
                          </Button>
                        );
                      })}
                    </Box>
                    {st.decision === 'Edit' && (
                      <Select
                        size="small"
                        fullWidth
                        displayEmpty
                        disabled={locked}
                        value={st.conditionId || ''}
                        onChange={(e) => setFindingCondition(detKey(det), e.target.value)}
                        renderValue={(v) => allConditions.find((item) => item.id === v)?.condition || 'Correct condition category *'}
                        inputProps={{ 'aria-label': `Correct condition for finding ${det.id}` }}
                        MenuProps={{ PaperProps: { sx: { maxWidth: { xs: 'calc(100vw - 32px)', lg: 340 }, '& .MuiMenuItem-root': { overflowWrap: 'anywhere' } } } }}
                        sx={{ mt: 1, bgcolor: bg.panel, minWidth: 0, '& .MuiSelect-select': { whiteSpace: 'normal', overflowWrap: 'anywhere' } }}
                      >
                        {(ASSET_TYPES[det.label]?.catalog.conditions || []).map((item) => (
                          <MenuItem key={item.id} value={item.id} sx={{ whiteSpace: 'normal' }}>{item.condition} · CAV {item.cav}</MenuItem>
                        ))}
                      </Select>
                    )}
                    {st.decision === 'Reject' && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Marked as not a finding: no component here, or the box is wrong. It will not be part of the approved result.
                      </Typography>
                    )}
                  </Box>
                );
              })}
              {addedOnImage.map((a) => (
                <Box key={a.id} data-finding-id={a.id} sx={{ border: `1px dashed ${accent.emerald}`, borderRadius: 1.5, p: 1.75, bgcolor: accent.emeraldSoft }}>
                  <Box onClick={() => setSelectedId(a.id)} sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ bgcolor: accent.emerald, color: '#04121A', fontSize: 12, fontWeight: 700, px: 0.8, py: 0.3, borderRadius: 0.75, fontFamily: telemetryFont }}>
                      {a.shortId}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{labelName(a.label)}</Typography>
                      <Typography variant="body2" color="text.secondary">Missed by model · added by inspector</Typography>
                    </Box>
                  </Box>
                  <Select
                    size="small"
                    fullWidth
                    disabled={locked}
                    value={a.label}
                    onChange={(e) => setAddedType(a.id, e.target.value)}
                    inputProps={{ 'aria-label': 'Component type' }}
                    sx={{ mt: 1.25, bgcolor: bg.panel }}
                  >
                    {Object.values(ASSET_TYPES).map((type) => (
                      <MenuItem key={type.label} value={type.label}>{type.label}</MenuItem>
                    ))}
                  </Select>
                  <Select
                    size="small"
                    fullWidth
                    displayEmpty
                    disabled={locked}
                    value={a.conditionId || ''}
                    onChange={(e) => setAddedCondition(a.id, e.target.value)}
                    renderValue={(v) => allConditions.find((item) => item.id === v)?.condition || 'Condition category *'}
                    inputProps={{ 'aria-label': 'Condition category' }}
                    MenuProps={{ PaperProps: { sx: { maxWidth: { xs: 'calc(100vw - 32px)', lg: 340 }, '& .MuiMenuItem-root': { overflowWrap: 'anywhere' } } } }}
                    sx={{ mt: 1.25, bgcolor: bg.panel, minWidth: 0, '& .MuiSelect-select': { whiteSpace: 'normal', overflowWrap: 'anywhere' } }}
                  >
                    {ASSET_TYPES[a.label].catalog.conditions.map((item) => (
                      <MenuItem key={item.id} value={item.id} sx={{ whiteSpace: 'normal' }}>{item.condition} · CAV {item.cav}</MenuItem>
                    ))}
                  </Select>
                  {a.cav && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      <b>CAV score:</b> {a.cav}
                    </Typography>
                  )}
                  <Button size="small" disabled={locked} onClick={() => removeAdded(a.id)} sx={{ mt: 0.5, fontSize: 12, color: 'text.secondary' }}>
                    Remove
                  </Button>
                </Box>
              ))}
            </Box>
            <Button
              fullWidth
              disabled={locked}
              variant={drawMode ? 'contained' : 'outlined'}
              color={drawMode ? 'primary' : 'inherit'}
              onClick={() => setDrawMode((v) => !v)}
              sx={{ mt: 1.5, borderStyle: 'dashed' }}
            >
              {drawMode ? 'Cancel — drawing a box…' : '+ Add missed component'}
            </Button>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>Mock condition predictions; source JSON provides component boxes and AI scores only. CAV is assigned separately using the condition mapping. Crossarm conditions are placeholders pending an approved crossarm CAV table.</Typography>
            </Box>
          </Card>

          <Card title="Inspection decision" sx={{ flexShrink: 0 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {reviewedCount} of {totalDetections} findings reviewed
              {!locked && incomplete ? ' — act on every finding to enable approval.' : '.'}
            </Typography>
            {locked ? (
              <Typography variant="body2" sx={{ mt: 2, fontWeight: 700 }}>No further inspector action: this inspection is approved.</Typography>
            ) : (
              <Box sx={{ display: 'flex', gap: 1.5, mt: 2 }}>
                <Button variant="outlined" onClick={() => navigate('/', { state: { showQueue: true } })}>Cancel</Button>
                <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={approve} disabled={incomplete} sx={{ flex: 1 }}>
                  {approved ? 'Save override' : 'Approve'}
                </Button>
              </Box>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mt: 1.5 }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: 12, minWidth: 0 }}>The latest review replaces any previous result.</Typography>
              <Box sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
                <ExportButton
                  label="Export"
                  tooltip={
                    'Planned: downloads this inspection’s findings as CSV — image, finding id, AI score %, condition, ' +
                    'CAV, and your confirm / edit / not-a-finding decision. Not wired yet.'
                  }
                />
              </Box>
            </Box>
          </Card>
        </Box>
        </Box>
      </Box>

      <Divider sx={{ mt: 4, borderColor: border.default }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 2 }}>
        <Link component={RouterLink} to="/" state={{ showQueue: true }} sx={{ fontSize: 14, color: 'primary.main' }}>
          ‹ Back to queue
        </Link>
        <Typography variant="body2" color="text.secondary">Review each AI detection, edit where needed, then approve once.</Typography>
      </Box>

      <MapDialog open={mapOpen} onClose={() => setMapOpen(false)} inspection={inspection} detections={detections} />
    </Box>
  );
}

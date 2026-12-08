import { useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MuiTooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import L from 'leaflet';
import LeafletMap, { esc } from '../components/LeafletMap';
import MapDialog, { FIRE_STATUS } from '../components/MapDialog';
import InspectionImageViewer from '../components/InspectionImageViewer';
import { accent, bg, border, cav, cavBorder, cavText, riskLevel, telemetryFont } from '../colors';
import PageHeader from '../components/PageHeader';
import Surface from '../components/Surface';
import ExportButton from '../components/ExportButton';
import { detailsData, queueData } from '../data/insulator-data';
import { FEEDBACK_OPTIONS } from './InspectionReviewPage';

const photoCtx = require.context('../assets/photos', false, /\.jpg$/);

const miniStructureIcon = L.divIcon({
  className: '',
  html: `<div style="width:12px;height:12px;border-radius:50%;background:${accent.cyan};
    border:3px solid #fff;box-shadow:0 0 0 3px ${accent.cyanSoft},0 0 10px rgba(56,189,248,.6);transform:translate(-50%,-50%)"></div>`,
  iconSize: [0, 0],
});

const feedbackLabel = (v) => FEEDBACK_OPTIONS.find((o) => o.value === v)?.label || v;

function Card({ title, sub, children, sx }) {
  return (
    <Surface sx={{ p: 2.5, ...sx }}>
      {title && <Typography variant="h2" component="h2">{title}</Typography>}
      {sub && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{sub}</Typography>}
      {children}
    </Surface>
  );
}

export default function SeniorReviewPage() {
  const { inspectionId } = useParams();
  const navigate = useNavigate();
  const inspection = detailsData[inspectionId] || Object.values(detailsData)[0];
  const order = queueData.records.filter((r) => r.status === 'Escalated review').map((r) => r.id);
  const index = Math.max(0, order.indexOf(inspection.id));

  const [imageIdx, setImageIdx] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [decisions, setDecisions] = useState({});
  const [mapOpen, setMapOpen] = useState(false);
  const [overlays, setOverlays] = useState(true);

  const images = inspection.images || [];
  const rejections = inspection.rejections || [];

  const image = images[imageIdx];
  const detections = image?.detections || [];

  const goTo = (i) => navigate(`/reviews/${order[i]}`);

  const changeImage = (i) => {
    setImageIdx(Math.max(0, Math.min(images.length - 1, i)));
    setSelectedId(null);
  };

  const reviewedCount = rejections.filter((r) => decisions[`${r.imageFile}:${r.detectionId}`]).length;

  const setDecision = (key, value) => setDecisions((prev) => ({ ...prev, [key]: value }));

  const findDetection = (imageFile, detId) =>
    images.find((im) => im.file === imageFile)?.detections.find((d) => d.id === detId);

  const submit = () => {
    if (index < order.length - 1) goTo(index + 1);
    else navigate('/', { state: { showQueue: true } });
  };

  const summary = useMemo(
    () => `${rejections.length} rejected finding${rejections.length === 1 ? '' : 's'} awaiting adjudication  ·  Worst condition: CAV ${inspection.worstCav}`,
    [inspection, rejections.length]
  );

  return (
    <Box sx={{ px: 5, py: 4, maxWidth: 1360 }}>
      <PageHeader
        trail={<>Transmission assets&nbsp;&nbsp;/&nbsp;&nbsp;Escalated review</>}
        title={`Escalated review ${inspection.id}`}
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
              bgcolor: accent.crimsonSoft, border: `1px solid ${accent.crimson}`, color: accent.crimson,
              fontFamily: telemetryFont, fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
            }}
          >
            <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: accent.crimson }} />
            {inspection.status.toUpperCase()}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontFamily: telemetryFont, fontSize: 12 }}>{summary}</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ fontFamily: telemetryFont, fontSize: 12 }}>
          Inspected {inspection.inspectedDate?.slice(0, 10)} · Inspector: {inspection.inspector}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 3, mt: 3, alignItems: 'flex-start', flexDirection: { xs: 'column', lg: 'row' } }}>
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
              onSelect={setSelectedId}
            />
            <Box sx={{ display: 'flex', gap: 1, mt: 2, alignItems: 'center' }}>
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
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
              <Typography variant="body2" color="text.secondary">
                Rejected boxes are highlighted for adjudication. Use Fit image to zoom back out.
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

        <Box sx={{ flex: { xs: '0 1 auto', lg: '0 0 380px' }, width: { xs: '100%', lg: 380 }, minWidth: 0, maxWidth: '100%', overflowWrap: 'anywhere', display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card
            title={`Rejected findings (${rejections.length})`}
            sub="Findings the inspector rejected. Confirm or overturn each rejection."
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
              {rejections.map((r) => {
                const key = `${r.imageFile}:${r.detectionId}`;
                const det = findDetection(r.imageFile, r.detectionId);
                const st = decisions[key];
                if (!det) return null;
                return (
                  <Box
                    key={key}
                    sx={{
                      position: 'relative', overflow: 'hidden',
                      border: `1px solid ${det.id === selectedId ? border.cyan : border.default}`,
                      borderRadius: 1.5, p: 1.75, bgcolor: det.id === selectedId ? bg.hover : bg.card,
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
                      ...(det.id === selectedId && {
                        '&::before': { content: '""', position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, bgcolor: accent.sky },
                      }),
                    }}
                  >
                    <Box
                      onClick={() => {
                        const idx = images.findIndex((im) => im.file === r.imageFile);
                        if (idx >= 0 && idx !== imageIdx) setImageIdx(idx);
                        setSelectedId(det.id);
                      }}
                      sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 1.5 }}
                    >
                      <Typography color="text.secondary" sx={{ fontWeight: 700, fontSize: 13, fontFamily: telemetryFont }}>{det.id}</Typography>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: 14 }}>Insulator</Typography>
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
                          <li><b>Condition category:</b> {det.condition}</li>
                          <li>
                            <b>CAV score:</b>{' '}
                            <Box component="span" sx={{ bgcolor: cav[det.cav], color: cavText[det.cav], border: `1px solid ${cavBorder[det.cav]}`, px: 0.75, borderRadius: 0.5, fontWeight: 700, fontSize: 12 }}>{det.cav}</Box>
                          </li>
                          <li>
                            <b>Risk score:</b>{' '}
                            <MuiTooltip
                              arrow
                              title={
                                <Box sx={{ fontSize: 12 }}>
                                  <Box sx={{ fontWeight: 700, mb: 0.75 }}>How the risk score is calculated</Box>
                                  <Box component="table" sx={{ borderCollapse: 'collapse', fontSize: 12, '& td': { py: 0.25, pr: 1.5 } }}>
                                    <tbody>
                                      <tr><td>Condition (CAVR)</td><td align="right">{det.risk.cavr}</td></tr>
                                      <tr><td>Attribute adjustment (AR)</td><td align="right">{det.risk.ar >= 0 ? `+${det.risk.ar}` : det.risk.ar}</td></tr>
                                      <tr><td>Fire risk (FR)</td><td align="right">{det.risk.fr} × 0.5 = +{det.risk.fr * 0.5}</td></tr>
                                      <tr><td>Safety exposure (PR)</td><td align="right">{det.risk.pr} × 0.5 = +{det.risk.pr * 0.5}</td></tr>
                                    </tbody>
                                    <tfoot>
                                      <tr>
                                        <td colSpan={2}><hr style={{ border: 'none', borderTop: '1px solid rgba(148,163,184,0.35)', margin: '4px 0' }} /></td>
                                      </tr>
                                      <tr>
                                        <td><b>Total</b></td>
                                        <td align="right"><b>{det.risk.score} → {det.risk.level} {riskLevel[det.risk.level].name}</b></td>
                                      </tr>
                                    </tfoot>
                                  </Box>
                                </Box>
                              }
                              slotProps={{ tooltip: { sx: { maxWidth: 340 } } }}
                            >
                              <HelpOutlineIcon sx={{ fontSize: 14, color: 'text.secondary', cursor: 'help', verticalAlign: 'text-bottom' }} />
                            </MuiTooltip>{' '}
                            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                              <Box component="span" sx={{ fontFamily: telemetryFont, fontSize: 12 }}>{det.risk.score}</Box>
                              <Box component="span" sx={{ bgcolor: riskLevel[det.risk.level].bg, color: riskLevel[det.risk.level].text, px: 0.75, borderRadius: 0.5, fontWeight: 700, fontSize: 12 }}>
                                {det.risk.level} {riskLevel[det.risk.level].name}
                              </Box>
                            </Box>
                          </li>
                        </Box>
                      </Box>
                      <ArrowForwardIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                    </Box>

                    <Box sx={{ mt: 1.25, p: 1.25, borderRadius: 1, bgcolor: accent.crimsonSoft, border: `1px solid color-mix(in srgb, ${accent.crimson} 40%, transparent)` }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 700, color: accent.crimson, fontFamily: telemetryFont, letterSpacing: '0.04em' }}>
                        REJECTED BY {r.inspector.toUpperCase()} · {r.rejectedAt}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>{feedbackLabel(r.feedback)}</Typography>
                      {r.note && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{r.note}</Typography>}
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1, mt: 1.25 }}>
                      {[['uphold', 'Uphold rejection', accent.crimson, accent.crimsonSoft], ['overturn', 'Overturn — keep finding', accent.emerald, accent.emeraldSoft]].map(([val, opt, c, soft]) => {
                        const active = st === val;
                        return (
                          <Button
                            key={val}
                            size="small"
                            variant="outlined"
                            onClick={() => setDecision(key, val)}
                            sx={{
                              flex: 1, py: 0.5, fontSize: 12, color: c, borderColor: active ? c : `color-mix(in srgb, ${c} 45%, transparent)`,
                              bgcolor: active ? soft : 'transparent',
                              '&:hover': { borderColor: c, bgcolor: soft },
                            }}
                          >
                            {opt}
                          </Button>
                        );
                      })}
                    </Box>
                  </Box>
                );
              })}
              {rejections.length === 0 && (
                <Typography variant="body2" color="text.secondary">No rejected findings on this record.</Typography>
              )}
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              Upholding a rejection removes the finding from the inspection record. Overturning restores it to the inspector's queue for re-review.
            </Typography>
          </Card>

          <Card title="Adjudication decision">
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {reviewedCount} of {rejections.length} rejected findings adjudicated.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, mt: 2 }}>
              <Button variant="outlined">Save draft</Button>
              <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={submit} sx={{ flex: 1 }}>Submit &amp; next</Button>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.5 }}>
              <ExportButton
                label="Export adjudication"
                tooltip={
                  'Planned: downloads the adjudication record as CSV — finding id, AI score %, condition, CAV, risk score + level, ' +
                  'inspector rejection reason and note, and the uphold/overturn decision. Not wired yet.'
                }
              />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>Decision is saved with reviewer and timestamp.</Typography>
          </Card>
        </Box>
      </Box>

      <Divider sx={{ mt: 4, borderColor: border.default }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 2 }}>
        <Link component={RouterLink} to="/" state={{ showQueue: true }} sx={{ fontSize: 14, color: 'primary.main' }}>
          ‹ Back to queue
        </Link>
        <Typography variant="body2" color="text.secondary">Adjudicate each rejected finding before submitting your decision.</Typography>
      </Box>

      <MapDialog open={mapOpen} onClose={() => setMapOpen(false)} inspection={inspection} detections={detections} />
    </Box>
  );
}

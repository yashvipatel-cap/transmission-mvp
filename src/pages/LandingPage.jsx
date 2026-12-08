import { useEffect, useMemo, useRef, useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import L from 'leaflet';
import LeafletMap, { esc } from '../components/LeafletMap';
import { accent, bg, border, riskLevel, telemetryFont, wash } from '../colors';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import Surface from '../components/Surface';
import InspectionQueueList from '../components/InspectionQueueList';
import QueueFilters, { useQueueFilters } from '../components/QueueFilters';
import { queueData } from '../data/insulator-data';

const { records } = queueData;
const RISK_LEVELS = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];
const MAP_HEIGHT = { xs: 360, md: 560 };
const CLUSTER_RADIUS_PX = 60;
const CLUSTER_OFF_ZOOM = 15; // at this zoom every structure is shown on its own

// Risk level inside each pin so the severity is never conveyed by colour alone.
function pinIcon(risk, selected) {
  const size = selected ? 38 : 32;
  const meta = riskLevel[risk.level];
  return L.divIcon({
    className: '',
    iconSize: [0, 0],
    html: `<div style="transform:translate(-50%,-50%);width:${size}px;height:${size}px;border-radius:50%;
      background:${meta.bg};color:${meta.text};border:${selected ? 3 : 2}px solid ${selected ? accent.sky : '#fff'};
      box-shadow:${selected ? `0 0 0 4px ${accent.cyanSoft},0 0 14px ${accent.cyanSoft}` : '0 1px 4px rgba(0,0,0,.5)'};display:flex;align-items:center;justify-content:center;
      font:700 11px 'JetBrains Mono',Arial,sans-serif">${risk.level}</div>`,
  });
}

// Numbered circle showing how many structures it groups; clicking it zooms in.
function clusterIcon(count) {
  const size = count >= 10 ? 46 : 40;
  return L.divIcon({
    className: '',
    iconSize: [0, 0],
    html: `<div style="transform:translate(-50%,-50%);width:${size}px;height:${size}px;border-radius:50%;
      background:var(--bg-panel);color:${accent.sky};border:2px solid ${accent.cyan};box-shadow:0 0 0 4px ${accent.cyanSoft},0 0 12px rgba(56,189,248,.4);
      box-sizing:border-box;display:flex;align-items:center;justify-content:center;
      font:700 15px Arial,sans-serif">${count}</div>`,
  });
}

const allBounds = L.latLngBounds(records.map((r) => [r.gps.lat, r.gps.lng])).pad(0.1);

function RiskBadge({ level, size, label }) {
  const meta = riskLevel[level];
  return (
    <Box
      component="span"
      aria-hidden="true"
      title={`${level} ${meta.name}`}
      sx={{
        width: label ? 'auto' : size, height: size, px: label ? 0.8 : 0, flexShrink: 0, borderRadius: label ? 1 : '50%', bgcolor: meta.bg,
        color: meta.text, fontSize: label ? 11 : 10, fontWeight: 700, fontFamily: telemetryFont,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {label || level}
    </Box>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedId, setSelectedId] = useState(null);
  const mapApi = useRef(null); // { highlight(id), show(id) } exposed by the Leaflet setup below
  const [showMap, setShowMap] = useState(!location.state?.showQueue); // back-to-queue links open with the map hidden
  const [selectTick, setSelectTick] = useState(0); // bumps on every pin click so re-clicking re-scrolls
  const pendingShow = useRef(null); // structure to fly to once a hidden map is re-shown
  const callbacks = useRef({});
  const filters = useQueueFilters();
  const shown = filters.filtered; // structures matching the filter bar; drives the map pins, list and queue table
  callbacks.current = { navigate, setSelectedId, selectedId, setSelectTick, shown };

  const summary = useMemo(
    () => ({
      structures: records.length,
      circuits: new Set(records.map((r) => r.circuit)).size,
      regions: new Set(records.map((r) => r.region)).size,
      critical: records.filter((r) => r.worstCav === 'D' || r.worstCav === 'E').length,
    }),
    []
  );

  // Keep the pins in step with the highlighted row without rebuilding the map.
  useEffect(() => {
    if (mapApi.current) mapApi.current.highlight(selectedId);
  }, [selectedId]);

  // Redraw the pins when the filters change.
  useEffect(() => {
    if (mapApi.current) mapApi.current.refresh();
  }, [shown]);

  // Bring the selected row into view inside the list (scrolls only the list, not the page).
  useEffect(() => {
    const row = selectedId && document.querySelector(`[data-record-id="${CSS.escape(String(selectedId))}"]`);
    if (!row) return;
    // Scrolls the list and, if needed, the page so the row ends up inside the visible window.
    row.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selectedId, selectTick]);

  const setupMap = (map) => {
    const layer = L.layerGroup().addTo(map);
    const pins = new Map(); // record id -> marker currently on the map
    let highlighted = null;

    // Greedy grid-free clustering in screen space: structures closer than CLUSTER_RADIUS_PX merge.
    const render = () => {
      layer.clearLayers();
      pins.clear();
      const zoom = map.getZoom();
      const groups = [];
      callbacks.current.shown.forEach((r) => {
        const pt = map.project([r.gps.lat, r.gps.lng], zoom);
        const group =
          zoom < CLUSTER_OFF_ZOOM && groups.find((g) => g.center.distanceTo(pt) < CLUSTER_RADIUS_PX);
        if (group) {
          group.items.push(r);
          group.sumX += pt.x;
          group.sumY += pt.y;
          group.center = L.point(group.sumX / group.items.length, group.sumY / group.items.length);
        } else {
          groups.push({ items: [r], sumX: pt.x, sumY: pt.y, center: pt });
        }
      });

      groups.forEach((g) => {
        if (g.items.length === 1) {
          const r = g.items[0];
          const marker = L.marker([r.gps.lat, r.gps.lng], {
            icon: pinIcon(r.risk, r.id === highlighted),
            title: `Structure ${r.structure}, circuit ${r.circuit}, risk score ${r.risk.score} (${r.risk.level} ${riskLevel[r.risk.level].name})`,
            alt: `Structure ${r.structure}, risk ${r.risk.level}`,
            zIndexOffset: r.id === highlighted ? 1000 : 0,
          });
          marker.bindTooltip(esc(r.structure), { direction: 'top', offset: [0, -16] });
          marker.on('click', () => {
            callbacks.current.setSelectedId(r.id);
            callbacks.current.setSelectTick((t) => t + 1);
          });
          marker.addTo(layer);
          pins.set(r.id, marker);
        } else {
          const count = g.items.length;
          const marker = L.marker(map.unproject(g.center, zoom), {
            icon: clusterIcon(count),
            title: `${count} structures. Select to zoom in.`,
            alt: `${count} structures`,
          });
          marker.on('click', () => {
            const bounds = L.latLngBounds(g.items.map((r) => [r.gps.lat, r.gps.lng]));
            map.flyToBounds(bounds, { padding: [60, 60], maxZoom: CLUSTER_OFF_ZOOM, duration: 0.6 });
          });
          marker.addTo(layer);
        }
      });
    };

    map.on('zoomend', render);
    highlighted = callbacks.current.selectedId; // restore highlight after the map is re-shown
    render();

    mapApi.current = {
      refresh: render,
      highlight(id) {
        highlighted = id;
        records.forEach((r) => {
          const marker = pins.get(r.id);
          if (marker) {
            marker.setIcon(pinIcon(r.risk, r.id === id));
            marker.setZIndexOffset(r.id === id ? 1000 : 0);
          }
        });
      },
      show(id) {
        const r = records.find((x) => x.id === id);
        if (r) map.flyTo([r.gps.lat, r.gps.lng], Math.max(map.getZoom(), CLUSTER_OFF_ZOOM), { duration: 0.6 });
      },
    };

    if (pendingShow.current) {
      mapApi.current.show(pendingShow.current);
      pendingShow.current = null;
    }

    return () => {
      map.off('zoomend', render);
      mapApi.current = null;
    };
  };

  const showOnMap = (id) => {
    setSelectedId(id);
    if (mapApi.current) mapApi.current.show(id);
    else {
      pendingShow.current = id;
      setShowMap(true);
    }
  };

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: { xs: 3, md: 4 }, maxWidth: 1440 }}>
      <PageHeader
        tag={false}
        title="Transmission network overview"
        subtitle="Every inspected structure, plotted at its image GPS location. Numbered circles group nearby structures; select one to zoom in. Individual pins show the defect risk level (80.10-04-05) found at that structure."
      />

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <StatCard label="Structures on map" value={summary.structures} />
        <StatCard label="Circuits" value={summary.circuits} />
        <StatCard label="Regions" value={summary.regions} />
        <StatCard label="Worst CAV D or E" value={summary.critical} glow />
      </Box>


      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2 }}>
        <Typography id="map-heading" variant="h2" component="h2">Structure locations</Typography>
        <Button
          variant="outlined"
          size="small"
          onClick={() => setShowMap((v) => !v)}
          aria-expanded={showMap}
          aria-controls="landing-map"
          sx={{ minWidth: 112, flexShrink: 0 }}
        >
          {showMap ? 'Hide map' : 'Show map'}
        </Button>
      </Box>

      <QueueFilters filters={filters} sx={{ mb: 3 }} />


      {showMap ? (
      <Box sx={{ display: 'flex', gap: 3, flexDirection: showMap ? { xs: 'column', lg: 'row' } : 'column', alignItems: 'stretch' }}>
        <Box component="section" aria-labelledby="map-heading" sx={{ flex: showMap ? '1 1 0' : '0 0 auto', minWidth: 0 }}>
          {showMap && (
          <>
          <Surface id="landing-map" sx={{ height: MAP_HEIGHT, overflow: 'hidden' }}>
            <LeafletMap label="Map of all inspected structures" bounds={allBounds} setup={setupMap} resetKey="landing" />
          </Surface>

          <Box sx={{ display: 'flex', gap: 2.5, mt: 2, flexWrap: 'wrap' }} aria-label="Map legend" role="group">
            {RISK_LEVELS.map((l) => (
              <Box key={l} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <RiskBadge level={l} size={22} />
                <Typography variant="body2" color="text.secondary">
                  {riskLevel[l].name}{l === 'L1' ? ' (immediate)' : l === 'L6' ? ' (monitor)' : ''}
                </Typography>
              </Box>
            ))}
          </Box>
          </>
          )}
        </Box>

        <Box component="section" aria-labelledby="list-heading" sx={{ flex: showMap ? { lg: '0 0 360px' } : '1 1 auto', minWidth: 0 }}>
          <Typography id="list-heading" variant="h2" component="h2" sx={{ mb: 2 }}>
            {shown.length === records.length ? `All structures (${records.length})` : `Structures (${shown.length} of ${records.length})`}
          </Typography>
          <Surface
            component="ul"
            sx={{ position: 'relative', listStyle: 'none', m: 0, p: 0, maxHeight: showMap ? { xs: 360, lg: MAP_HEIGHT.md } : 'none', overflowY: 'auto', overflowX: 'hidden' }}
          >
            {shown.length === 0 && (
              <Box component="li" sx={{ px: 2, py: 2 }}>
                <Typography variant="body2" color="text.secondary">No structures match the current filters.</Typography>
              </Box>
            )}
            {shown.map((r) => (
              <Box
                component="li"
                key={r.id}
                data-record-id={r.id}
                sx={{
                  position: 'relative', display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1.5, rowGap: 0.5, px: 2, py: 1.25,
                  borderBottom: `1px solid ${border.default}`, bgcolor: r.id === selectedId ? wash.tide : 'transparent',
                  boxShadow: r.id === selectedId ? `inset 3px 0 0 ${accent.sky}` : 'none', transition: 'background-color .15s',
                  '&:hover': { bgcolor: r.id === selectedId ? wash.tide : bg.hover }, '&:last-of-type': { borderBottom: 0 },
                }}
              >
                <RiskBadge level={r.risk.level} size={24} />
                <Box sx={{ flex: '1 1 120px', minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: 14, fontFamily: telemetryFont }}>
                    Structure {r.structure}
                    <Box component="span" sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
                      , risk score {r.risk.score} ({r.risk.level} {riskLevel[r.risk.level].name})
                    </Box>
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontFamily: telemetryFont, fontSize: 12 }}>
                    {r.circuit} · {r.gps.lat.toFixed(4)}, {r.gps.lng.toFixed(4)}
                  </Typography>
                </Box>
                <Box
                  component="span"
                  title={`${r.risk.level} ${riskLevel[r.risk.level].name} — ${riskLevel[r.risk.level].action}`}
                  sx={{ fontFamily: telemetryFont, fontSize: 12, fontWeight: 700, color: 'text.secondary', flexShrink: 0 }}
                >
                  {r.risk.score}
                </Box>
                <Button size="small" onClick={() => showOnMap(r.id)} aria-label={`Show structure ${r.structure} on map`}>
                  Show
                </Button>
                <Button size="small" component={RouterLink} to={`/inspections/${r.id}`} aria-label={`Open inspection ${r.id}`}>
                  Open
                </Button>
              </Box>
            ))}
          </Surface>
        </Box>
      </Box>
      ) : (
        <InspectionQueueList filters={filters} />
      )}
    </Box>
  );
}

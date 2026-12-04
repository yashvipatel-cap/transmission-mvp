import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Pagination from '@mui/material/Pagination';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { cav, cavText, tint } from '../colors';
import Surface from '../components/Surface';
import QueueFilters, { useQueueFilters } from './QueueFilters';
import queueData from '../data/inspections.json';
import detailsData from '../data/inspection-details.json';

const { stats } = queueData;
const ROWS_PER_PAGE = 6;
const CAV_RANK = { A: 0, B: 1, C: 2, D: 3, E: 4 };
const labelName = (l) =>
  ({ Wishbone: 'Wishbone insulator', String: 'Insulator string', Pole: 'Pole', Crossarm: 'Crossarm' })[l] || l;

const worstCavOf = (dets) =>
  dets.reduce((w, d) => (CAV_RANK[d.cav] > CAV_RANK[w] ? d.cav : w), 'A');

function formatDate(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  return `${day} · ${d.toTimeString().slice(0, 5)}`;
}

function CavChip({ level }) {
  return (
    <Chip
      label={`CAV ${level}`}
      size="small"
      sx={{ bgcolor: cav[level], color: cavText[level], fontWeight: 700, borderRadius: 1 }}
    />
  );
}

// Inspection queue tabs, filters, table and pagination. Shared by the landing page and the inspection queue page.
// Pass `filters` (from useQueueFilters) when the parent renders the filter bar itself; otherwise the list owns its filters.
export default function InspectionQueueList({ filters: externalFilters }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [view, setView] = useState('assets');
  const [page, setPage] = useState(1);
  const ownFilters = useQueueFilters();
  const filters = externalFilters || ownFilters;
  const { search, circuit, source, filtered } = filters;

  useEffect(() => { setPage(1); }, [search, circuit, source]);

  // Asset view: one row per inspection record (TLDS-style fields)
  const assetRows = filtered;

  // Photo view: one row per captured image
  const photoRows = useMemo(() => {
    const rows = [];
    filtered.forEach((r) => {
      const imgs = detailsData[r.id]?.images || [];
      imgs.forEach((im, i) =>
        rows.push({
          key: `${r.id}:${im.file}`,
          record: r,
          file: im.file,
          imgIndex: i + 1,
          imgTotal: imgs.length,
          detCount: im.detections.length,
          worstCav: worstCavOf(im.detections),
          topLabels: [...new Set(im.detections.map((x) => labelName(x.label)))].slice(0, 2),
        })
      );
    });
    return rows;
  }, [filtered]);

  const rows = view === 'assets' ? assetRows : photoRows;
  const pageRows = rows.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);

  const HEAD = view === 'assets'
    ? ['Structure / circuit', 'Unit', 'Circuit', 'Inspected', 'Work due', 'Inspection type', 'Source', 'Worst CAV', 'Status', '']
    : ['Photo', 'Structure / circuit', 'Region', 'AI detections', 'Worst CAV', 'Inspection type', 'Source', 'Status', ''];

  const viewToggle = (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={view}
      onChange={(_, v) => { if (v) { setView(v); setPage(1); } }}
      sx={{ bgcolor: '#fff', flexShrink: 0 }}
    >
      <ToggleButton value="assets" sx={{ px: 2 }}>By asset</ToggleButton>
      <ToggleButton value="photos" sx={{ px: 2 }}>By photo</ToggleButton>
    </ToggleButtonGroup>
  );

  return (
    <>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mt: 4, borderBottom: `1px solid ${tint.mid}` }}>
        <Tab label={`Awaiting review (${stats.awaitingReview})`} />
        <Tab label={`All records (${stats.totalRecords})`} />
        <Tab label={`Reviewed (${stats.reviewedTotal})`} />
      </Tabs>

      {externalFilters ? (
        <Box sx={{ mt: 2.5 }}>{viewToggle}</Box>
      ) : (
        <QueueFilters filters={filters} leading={viewToggle} sx={{ mt: 2.5 }} />
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3, mb: 2 }}>
        <Typography variant="h3" component="h2">
          {rows.length} {view === 'assets' ? 'records' : 'photos'} awaiting review
        </Typography>
        <Typography variant="body2" color="text.secondary">Sorted by: Worst CAV ⌄</Typography>
      </Box>

      <Surface sx={{ overflow: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              {HEAD.map((h) => (
                <TableCell key={h} sx={{ whiteSpace: 'nowrap' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {view === 'assets' &&
              pageRows.map((r) => (
                <TableRow key={r.id} hover onClick={() => navigate(`/inspections/${r.id}`)} sx={{ cursor: 'pointer', '& td': { py: 1.5 } }}>
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'primary.main' }}>{r.structure} / {r.circuit}</Typography>
                    <Typography variant="body2" color="text.secondary">{r.id} · {r.defectCount} detections</Typography>
                  </TableCell>
                  <TableCell>{r.unit}</TableCell>
                  <TableCell>{r.circuit}</TableCell>
                  <TableCell>{formatDate(r.captured)}</TableCell>
                  <TableCell>Mar 30, 2027</TableCell>
                  <TableCell>{r.inspectionType}</TableCell>
                  <TableCell>{r.source}</TableCell>
                  <TableCell><CavChip level={r.worstCav} /></TableCell>
                  <TableCell>{r.status}</TableCell>
                  <TableCell align="right">
                    <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={(e) => { e.stopPropagation(); navigate(`/inspections/${r.id}`); }}>
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            {view === 'photos' &&
              pageRows.map((p) => (
                <TableRow key={p.key} hover onClick={() => navigate(`/inspections/${p.record.id}`)} sx={{ cursor: 'pointer', '& td': { py: 1.5 } }}>
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{p.file}</Typography>
                    <Typography variant="body2" color="text.secondary">Image {p.imgIndex} of {p.imgTotal} · {p.record.id}</Typography>
                  </TableCell>
                  <TableCell>{p.record.structure} / {p.record.circuit}</TableCell>
                  <TableCell>{p.record.region}</TableCell>
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{p.detCount} detections</Typography>
                    <Typography variant="body2" color="text.secondary">{p.topLabels.join(' · ')}</Typography>
                  </TableCell>
                  <TableCell><CavChip level={p.worstCav} /></TableCell>
                  <TableCell>{p.record.inspectionType}</TableCell>
                  <TableCell>{p.record.source}</TableCell>
                  <TableCell>{p.record.status}</TableCell>
                  <TableCell align="right">
                    <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={(e) => { e.stopPropagation(); navigate(`/inspections/${p.record.id}`); }}>
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </Surface>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Showing {rows.length ? (page - 1) * ROWS_PER_PAGE + 1 : 0}–{Math.min(page * ROWS_PER_PAGE, rows.length)} of {rows.length}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography variant="body2" color="text.secondary">Rows per page: {ROWS_PER_PAGE} ⌄</Typography>
          <Pagination count={Math.ceil(rows.length / ROWS_PER_PAGE)} page={page} onChange={(_, v) => setPage(v)} color="primary" shape="rounded" />
        </Box>
      </Box>
    </>
  );
}

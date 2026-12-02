import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Select from '@mui/material/Select';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { brand, cav, tint } from '../colors';
import queueData from '../data/inspections.json';
import detailsData from '../data/inspection-details.json';

const { stats } = queueData;
const ROWS_PER_PAGE = 6;
const CAV_TEXT = { B: '#3E3935', C: '#3E3935' };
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
      sx={{ bgcolor: cav[level], color: CAV_TEXT[level] || '#fff', fontWeight: 700, borderRadius: 1 }}
    />
  );
}

function StatCard({ label, value, sub }) {
  return (
    <Box sx={{ flex: 1, bgcolor: '#fff', border: `1px solid ${tint.mid}`, borderRadius: 2, p: 2.5 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: '2rem', lineHeight: 1.2, my: 0.5 }}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary">{sub}</Typography>
    </Box>
  );
}

export default function InspectionQueuePage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [view, setView] = useState('assets');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [circuit, setCircuit] = useState('All');
  const [source, setSource] = useState('All');

  const circuits = useMemo(() => [...new Set(queueData.records.map((r) => r.circuit))], []);
  const sources = useMemo(() => [...new Set(queueData.records.map((r) => r.source))], []);

  const recordMatch = (r) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q || r.id.toLowerCase().includes(q) || r.structure.toLowerCase().includes(q) || r.circuit.toLowerCase().includes(q);
    return matchesSearch && (circuit === 'All' || r.circuit === circuit) && (source === 'All' || r.source === source);
  };

  // Asset view: one row per inspection record (TLDS-style fields)
  const assetRows = useMemo(() => queueData.records.filter(recordMatch), [search, circuit, source]); // eslint-disable-line react-hooks/exhaustive-deps

  // Photo view: one row per captured image
  const photoRows = useMemo(() => {
    const rows = [];
    queueData.records.filter(recordMatch).forEach((r) => {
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
  }, [search, circuit, source]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = view === 'assets' ? assetRows : photoRows;
  const pageRows = rows.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);
  const reset = () => { setSearch(''); setCircuit('All'); setSource('All'); setPage(1); };

  const HEAD = view === 'assets'
    ? ['Structure / circuit', 'Unit', 'Circuit', 'Inspected', 'Work due', 'Inspection type', 'Source', 'Worst CAV', 'Status', '']
    : ['Photo', 'Structure / circuit', 'Region', 'AI detections', 'Worst CAV', 'Inspection type', 'Source', 'Status', ''];

  return (
    <Box sx={{ px: 5, py: 4, maxWidth: 1400 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Transmission assets&nbsp;&nbsp;/&nbsp;&nbsp;Inspections
        </Typography>
        <Typography sx={{ fontSize: 11, letterSpacing: '0.14em', color: brand.stone }}>
          WIREFRAME · EXAMPLE DATA
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mt: 2 }}>
        <Box>
          <Typography variant="h1" sx={{ fontSize: '2rem' }}>Inspection queue</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Review AI-detected defects across your transmission assets.
          </Typography>
        </Box>
        <Select size="small" value="me" sx={{ bgcolor: '#fff', minWidth: 150 }}>
          <MenuItem value="me">Assigned to me</MenuItem>
          <MenuItem value="all">All inspectors</MenuItem>
        </Select>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
        <StatCard label="Awaiting review" value={stats.awaitingReview} sub="AI findings ready for inspection" />
        <StatCard label="High-priority records" value={String(stats.highPriority).padStart(2, '0')} sub="CAV D–E · review these first" />
        <StatCard label="Reviewed today" value={stats.reviewedToday} sub={`${stats.approvedToday} approved · ${stats.disapprovedToday} disapproved`} />
        <StatCard label="Total records" value={stats.totalRecords} sub="Current survey batch" />
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mt: 4, borderBottom: `1px solid ${tint.mid}` }}>
        <Tab label={`Awaiting review (${stats.awaitingReview})`} />
        <Tab label={`All records (${stats.totalRecords})`} />
        <Tab label={`Reviewed (${stats.reviewedTotal})`} />
      </Tabs>

      <Box sx={{ display: 'flex', gap: 2, mt: 2.5, alignItems: 'center' }}>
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
        <TextField
          size="small"
          placeholder="Search record, structure, or circuit…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          sx={{ flex: 1.4, bgcolor: '#fff' }}
        />
        <Select size="small" value={circuit} onChange={(e) => { setCircuit(e.target.value); setPage(1); }} sx={{ flex: 1, bgcolor: '#fff' }}>
          <MenuItem value="All">Circuit: All</MenuItem>
          {circuits.map((c) => <MenuItem key={c} value={c}>{`Circuit: ${c}`}</MenuItem>)}
        </Select>
        <Select size="small" value={source} onChange={(e) => { setSource(e.target.value); setPage(1); }} sx={{ flex: 1, bgcolor: '#fff' }}>
          <MenuItem value="All">Source: All</MenuItem>
          {sources.map((s) => <MenuItem key={s} value={s}>{`Source: ${s}`}</MenuItem>)}
        </Select>
        <Select size="small" value="30" sx={{ flex: 1, bgcolor: '#fff' }}>
          <MenuItem value="30">Captured: Last 30 days</MenuItem>
          <MenuItem value="7">Captured: Last 7 days</MenuItem>
        </Select>
        <Button variant="outlined" onClick={reset} sx={{ bgcolor: '#fff' }}>Reset filters</Button>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3, mb: 1.5 }}>
        <Typography sx={{ fontWeight: 700 }}>
          {rows.length} {view === 'assets' ? 'records' : 'photos'} awaiting review
        </Typography>
        <Typography variant="body2" color="text.secondary">Sorted by: Worst CAV ⌄</Typography>
      </Box>

      <Box sx={{ bgcolor: '#fff', border: `1px solid ${tint.mid}`, borderRadius: 2, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#F1F4F7' }}>
              {HEAD.map((h) => (
                <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: 13, borderBottom: 'none', whiteSpace: 'nowrap' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {view === 'assets' &&
              pageRows.map((r) => (
                <TableRow key={r.id} hover onClick={() => navigate(`/inspections/${r.id}`)} sx={{ cursor: 'pointer', '& td': { py: 1.5 } }}>
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{r.structure} / {r.circuit}</Typography>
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
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Showing {rows.length ? (page - 1) * ROWS_PER_PAGE + 1 : 0}–{Math.min(page * ROWS_PER_PAGE, rows.length)} of {rows.length}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography variant="body2" color="text.secondary">Rows per page: {ROWS_PER_PAGE} ⌄</Typography>
          <Pagination count={Math.ceil(rows.length / ROWS_PER_PAGE)} page={page} onChange={(_, v) => setPage(v)} color="primary" shape="rounded" />
        </Box>
      </Box>
    </Box>
  );
}

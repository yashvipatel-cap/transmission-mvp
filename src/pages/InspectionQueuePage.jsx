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
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { brand, tint } from '../colors';
import queueData from '../data/inspections.json';

const { stats } = queueData;
const ROWS_PER_PAGE = 6;

const PRIORITY_STYLES = {
  High: { bgcolor: '#FDEBE2', color: brand.arbutus },
  Medium: { bgcolor: '#FFF4E0', color: '#8A6116' },
  Low: { bgcolor: tint.mid, color: 'text.secondary' },
};

function formatCaptured(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = d.toTimeString().slice(0, 5);
  return `${day.replace(' ', ' ')} · ${time}`;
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
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('All');
  const [priority, setPriority] = useState('All');

  const regions = useMemo(() => [...new Set(queueData.records.map((r) => r.region))], []);

  const filtered = useMemo(
    () =>
      queueData.records.filter((r) => {
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          r.id.toLowerCase().includes(q) ||
          r.structure.toLowerCase().includes(q) ||
          r.circuit.toLowerCase().includes(q);
        return matchesSearch && (region === 'All' || r.region === region) && (priority === 'All' || r.priority === priority);
      }),
    [search, region, priority]
  );

  const pageRows = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);
  const reset = () => { setSearch(''); setRegion('All'); setPriority('All'); setPage(1); };

  return (
    <Box sx={{ px: 5, py: 4, maxWidth: 1320 }}>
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
        <StatCard label="High-priority records" value={String(stats.highPriority).padStart(2, '0')} sub="Review these records first" />
        <StatCard label="Reviewed today" value={stats.reviewedToday} sub={`${stats.approvedToday} approved · ${stats.disapprovedToday} disapproved`} />
        <StatCard label="Total records" value={stats.totalRecords} sub="Current survey batch" />
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mt: 4, borderBottom: `1px solid ${tint.mid}` }}>
        <Tab label={`Awaiting review (${stats.awaitingReview})`} />
        <Tab label={`All records (${stats.totalRecords})`} />
        <Tab label={`Reviewed (${stats.reviewedTotal})`} />
      </Tabs>

      <Box sx={{ display: 'flex', gap: 2, mt: 2.5 }}>
        <TextField
          size="small"
          placeholder="Search record, asset, or circuit…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          sx={{ flex: 1.4, bgcolor: '#fff' }}
        />
        <Select size="small" value={region} onChange={(e) => { setRegion(e.target.value); setPage(1); }} sx={{ flex: 1, bgcolor: '#fff' }}>
          <MenuItem value="All">Region: All</MenuItem>
          {regions.map((r) => <MenuItem key={r} value={r}>{`Region: ${r}`}</MenuItem>)}
        </Select>
        <Select size="small" value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }} sx={{ flex: 1, bgcolor: '#fff' }}>
          <MenuItem value="All">Priority: All</MenuItem>
          {['High', 'Medium', 'Low'].map((p) => <MenuItem key={p} value={p}>{`Priority: ${p}`}</MenuItem>)}
        </Select>
        <Select size="small" value="30" sx={{ flex: 1.2, bgcolor: '#fff' }}>
          <MenuItem value="30">Captured: Last 30 days</MenuItem>
          <MenuItem value="7">Captured: Last 7 days</MenuItem>
        </Select>
        <Button variant="outlined" onClick={reset} sx={{ bgcolor: '#fff' }}>Reset filters</Button>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3, mb: 1.5 }}>
        <Typography sx={{ fontWeight: 700 }}>{filtered.length} records awaiting review</Typography>
        <Typography variant="body2" color="text.secondary">Sorted by: Highest priority ⌄</Typography>
      </Box>

      <Box sx={{ bgcolor: '#fff', border: `1px solid ${tint.mid}`, borderRadius: 2, overflow: 'hidden' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#F1F4F7' }}>
              {['Inspection / captured', 'Asset / circuit', 'Region', 'AI findings', 'Priority', 'Review status', ''].map((h) => (
                <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: 13, borderBottom: 'none' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {pageRows.map((r) => {
              const p = PRIORITY_STYLES[r.priority];
              return (
                <TableRow
                  key={r.id}
                  hover
                  onClick={() => navigate(`/inspections/${r.id}`)}
                  sx={{ cursor: 'pointer', '& td': { py: 2 } }}
                >
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{r.id}</Typography>
                    <Typography variant="body2" color="text.secondary">{formatCaptured(r.captured)}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{r.structure} / {r.circuit}</Typography>
                    <Typography variant="body2" color="text.secondary">{r.assetType}</Typography>
                  </TableCell>
                  <TableCell>{r.region}</TableCell>
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{r.defectCount} defect{r.defectCount > 1 ? 's' : ''}</Typography>
                    <Typography variant="body2" color="text.secondary">{r.defects.join(' · ')}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={r.priority} size="small" sx={{ bgcolor: p.bgcolor, color: p.color, fontWeight: 700, borderRadius: 1 }} />
                  </TableCell>
                  <TableCell>{r.status}</TableCell>
                  <TableCell align="right">
                    <Button
                      variant="contained"
                      endIcon={<ArrowForwardIcon />}
                      onClick={(e) => { e.stopPropagation(); navigate(`/inspections/${r.id}`); }}
                    >
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Showing {(page - 1) * ROWS_PER_PAGE + 1}–{Math.min(page * ROWS_PER_PAGE, filtered.length)} of {filtered.length}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography variant="body2" color="text.secondary">Rows per page: {ROWS_PER_PAGE} ⌄</Typography>
          <Pagination
            count={Math.ceil(filtered.length / ROWS_PER_PAGE)}
            page={page}
            onChange={(_, v) => setPage(v)}
            color="primary"
            shape="rounded"
          />
        </Box>
      </Box>
    </Box>
  );
}

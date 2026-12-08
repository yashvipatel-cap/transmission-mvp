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
import TableSortLabel from '@mui/material/TableSortLabel';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { accent, border, cav, cavBorder, cavText, riskLevel, telemetryFont } from '../colors';
import Surface from './Surface';
import ExportButton from './ExportButton';
import { useQueueFilters } from './QueueFilters';
import { queueData } from '../data/insulator-data';

const { stats } = queueData;
const ROWS_PER_PAGE = 6;
const CAV_RANK = { A: 0, B: 1, C: 2, D: 3, E: 4 };

const SORTERS = {
  structure: (r) => r.structure,
  unit: (r) => r.unit,
  circuit: (r) => r.circuit,
  captured: (r) => r.captured,
  workDue: () => '2027-03-30',
  inspectionType: (r) => r.inspectionType,
  source: (r) => r.source,
  worstCav: (r) => CAV_RANK[r.worstCav],
  risk: (r) => r.risk?.score ?? -1,
  status: (r) => r.status,
};
const HEAD = [
  ['structure', 'Structure / circuit'], ['unit', 'Unit'], ['circuit', 'Circuit'],
  ['captured', 'Inspected'], ['workDue', 'Work due'], ['inspectionType', 'Inspection type'],
  ['source', 'Source'], ['worstCav', 'Worst CAV'], ['risk', 'Worst risk'], ['status', 'Status'], [null, ''],
];

const TABS = [
  { key: 'awaiting', label: 'Awaiting review', match: (r) => r.status === 'Awaiting review', count: stats.awaitingReview },
  { key: 'escalated', label: 'Escalated review', match: (r) => r.status === 'Escalated review', count: stats.escalatedReview ?? filteredCount(queueData.records, 'Escalated review') },
  { key: 'all', label: 'All records', match: () => true, count: stats.totalRecords },
  { key: 'reviewed', label: 'Reviewed', match: (r) => !['Awaiting review', 'Escalated review'].includes(r.status), count: stats.reviewedTotal },
];
function filteredCount(records, status) {
  return records.filter((r) => r.status === status).length;
}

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
      sx={{ bgcolor: cav[level], color: cavText[level], border: `1px solid ${cavBorder[level]}`, fontWeight: 700, borderRadius: 1 }}
    />
  );
}

function RiskChip({ risk }) {
  if (!risk) return null;
  return (
    <Chip
      label={`${risk.score} · ${risk.level}`}
      size="small"
      title={`${risk.level} ${riskLevel[risk.level].name} — ${riskLevel[risk.level].action}`}
      sx={{ bgcolor: riskLevel[risk.level].bg, color: riskLevel[risk.level].text, fontWeight: 700, borderRadius: 1, fontFamily: telemetryFont, fontSize: 12 }}
    />
  );
}

// Inspection queue tabs, filters, table and pagination. Shared by the landing page and the inspection queue page.
// Pass `filters` (from useQueueFilters) when the parent renders the filter bar itself; otherwise the list owns its filters.
export default function InspectionQueueList({ filters: externalFilters }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ key: null, dir: 'asc' });
  const ownFilters = useQueueFilters();
  const filters = externalFilters || ownFilters;
  const { search, circuit, source, cav, risk, status, filtered } = filters;

  useEffect(() => { setPage(1); }, [search, circuit, source, cav, risk, status]);

  const toggleSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));

  // One row per inspection record (TLDS-style fields), tab-filtered then optionally sorted
  const rows = useMemo(() => {
    const tabRows = filtered.filter(TABS[tab].match);
    if (!sort.key) return tabRows;
    const val = SORTERS[sort.key];
    return [...tabRows].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      const cmp = typeof x === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.dir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sort, tab]);
  const pageRows = rows.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);


  return (
    <>
      <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(1); }} sx={{ mt: 4, borderBottom: `1px solid ${border.default}` }}>
        {TABS.map((t) => <Tab key={t.key} label={`${t.label} (${t.count})`} />)}
      </Tabs>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3, mb: 2 }}>
        <Typography variant="h3" component="h2">
          {rows.length} records · {TABS[tab].label.toLowerCase()}
        </Typography>
        <ExportButton
          label="Export CSV"
          tooltip={
            'Planned: downloads the current table view as CSV — this tab, filters, and sort order applied. ' +
            'Columns: structure, unit, circuit, inspected, work due, inspection type, source, worst CAV, worst risk, status. ' +
            'Not wired yet — export would be server-side in production.'
          }
        />
      </Box>

      <Surface sx={{ overflow: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              {HEAD.map(([key, h]) => (
                <TableCell key={h} sx={{ whiteSpace: 'nowrap' }} sortDirection={sort.key === key ? sort.dir : false}>
                  {key ? (
                    <TableSortLabel active={sort.key === key} direction={sort.key === key ? sort.dir : 'asc'} onClick={() => toggleSort(key)}>
                      {h}
                    </TableSortLabel>
                  ) : h}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {pageRows.map((r) => {
              const target = r.status === 'Escalated review' ? `/reviews/${r.id}` : `/inspections/${r.id}`;
              return (
                <TableRow key={r.id} hover onClick={() => navigate(target)} sx={{ cursor: 'pointer', '& td': { py: 1.5 } }}>
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: 14, color: 'primary.main', fontFamily: telemetryFont }}>{r.structure} / {r.circuit}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontFamily: telemetryFont, fontSize: 12 }}>{r.id} · {r.defectCount} detections</Typography>
                  </TableCell>
                  <TableCell>{r.unit}</TableCell>
                  <TableCell>{r.circuit}</TableCell>
                  <TableCell>{formatDate(r.captured)}</TableCell>
                  <TableCell>Mar 30, 2027</TableCell>
                  <TableCell>{r.inspectionType}</TableCell>
                  <TableCell>{r.source}</TableCell>
                  <TableCell><CavChip level={r.worstCav} /></TableCell>
                  <TableCell><RiskChip risk={r.risk} /></TableCell>
                  <TableCell sx={{ minWidth: 150 }}>
                    {r.status === 'Escalated review' ? (
                      <Chip size="small" label="Escalated review" sx={{ bgcolor: accent.crimsonSoft, color: accent.crimson, border: `1px solid color-mix(in srgb, ${accent.crimson} 45%, transparent)`, fontWeight: 700, fontSize: 12 }} />
                    ) : r.status}
                  </TableCell>
                  <TableCell align="right" sx={{ minWidth: 160 }}>
                    <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={(e) => { e.stopPropagation(); navigate(target); }} sx={{ minWidth: 140, justifyContent: 'space-between' }}>
                      {r.status === 'Escalated review' ? 'Adjudicate' : 'Review'}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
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

import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import BarChartIcon from '@mui/icons-material/BarChart';
import { brand, tint } from '../colors';
import report from '../data/report.json';

function MetricCard({ label, value, sub }) {
  return (
    <Box sx={{ flex: 1, bgcolor: '#F7F9FB', border: `1px solid ${tint.mid}`, borderRadius: 1.5, p: 2 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: '1.75rem', lineHeight: 1.2, my: 0.5 }}>{value}</Typography>
      <Typography variant="body2" color="text.secondary">{sub}</Typography>
    </Box>
  );
}

// Illustrative report content rendered inside the Power BI embed boundary.
// When report.powerBiEmbedUrl is configured with a real embed URL, the iframe is used instead.
function IllustrativeReport() {
  const m = report.metrics;
  const maxWeek = Math.max(...report.inspectionsByWeek.map((w) => w.count));
  const maxDefect = Math.max(...report.defectsByType.map((d) => d.count));

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Box>
          <Typography sx={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: '1.4rem' }}>Inspection performance</Typography>
          <Typography variant="body2" color="text.secondary">{report.period}</Typography>
        </Box>
        <Typography sx={{ fontSize: 11, letterSpacing: '0.14em', color: brand.stone }}>ILLUSTRATIVE REPORT CONTENT</Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
        <MetricCard label="Total inspections" value={m.totalInspections} sub="Current reporting period" />
        <MetricCard label="Awaiting review" value={m.awaitingReview} sub={`${m.awaitingHighPriority} high priority`} />
        <MetricCard label="Review completion" value={`${m.reviewCompletion}%`} sub={m.reviewedCount} />
        <MetricCard label="Approved findings" value={m.approvedFindings} sub={`${m.disapprovedInspections} inspections disapproved`} />
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
        <Box sx={{ flex: 1, border: `1px solid ${tint.mid}`, borderRadius: 1.5, p: 2.5 }}>
          <Typography sx={{ fontWeight: 700 }}>Inspections by capture week</Typography>
          <Typography variant="body2" color="text.secondary">{m.totalInspections} records in the selected period</Typography>
          <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 200, mt: 3, px: 3 }}>
            {report.inspectionsByWeek.map((w) => (
              <Box key={w.week} sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{w.count}</Typography>
                <Box sx={{ width: '70%', height: `${(w.count / maxWeek) * 80}%`, bgcolor: '#8B9AA6', borderRadius: '4px 4px 0 0', mt: 0.5 }} />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{w.week}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={{ flex: 1, border: `1px solid ${tint.mid}`, borderRadius: 1.5, p: 2.5 }}>
          <Typography sx={{ fontWeight: 700 }}>AI defects by type</Typography>
          <Typography variant="body2" color="text.secondary">{report.defectsTotal} detections · before inspector validation</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 4 }}>
            {report.defectsByType.map((d) => (
              <Box key={d.type} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body2" sx={{ width: 130 }}>{d.type}</Typography>
                <Box sx={{ flex: 1, bgcolor: tint.light, borderRadius: 1, height: 22 }}>
                  <Box sx={{ width: `${(d.count / maxDefect) * 100}%`, bgcolor: '#8B9AA6', height: '100%', borderRadius: 1 }} />
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700, width: 30, textAlign: 'right' }}>{d.count}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      <Box sx={{ border: `1px solid ${tint.mid}`, borderRadius: 1.5, p: 2.5, mt: 2 }}>
        <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Regional review summary</Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              {['Region', 'Inspections', 'Awaiting review', 'Approved', 'Disapproved'].map((h, i) => (
                <TableCell key={h} align={i === 0 ? 'left' : 'right'} sx={{ color: 'text.secondary', fontSize: 13, borderBottom: `1px solid ${tint.mid}` }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {report.regionalSummary.map((r) => (
              <TableRow key={r.region}>
                <TableCell sx={{ fontWeight: 700, borderBottom: `1px solid ${tint.light}` }}>{r.region}</TableCell>
                <TableCell align="right" sx={{ borderBottom: `1px solid ${tint.light}` }}>{r.inspections}</TableCell>
                <TableCell align="right" sx={{ borderBottom: `1px solid ${tint.light}` }}>{r.awaiting}</TableCell>
                <TableCell align="right" sx={{ borderBottom: `1px solid ${tint.light}` }}>{r.approved}</TableCell>
                <TableCell align="right" sx={{ borderBottom: `1px solid ${tint.light}` }}>{r.disapproved}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
}

function PowerBiEmbed() {
  const [tab, setTab] = useState(0);
  return (
    <Box sx={{ bgcolor: '#fff', border: `1px solid ${tint.mid}`, borderRadius: 2, overflow: 'hidden', mt: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 3, py: 1.5, borderBottom: `1px solid ${tint.mid}`, bgcolor: '#EDF1F4' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <BarChartIcon fontSize="small" sx={{ color: brand.spruce }} />
          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
            Power BI &nbsp;/&nbsp; {report.reportTitle}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 3 }}>
          <Typography component="button" sx={{ fontWeight: 700, fontSize: 13, background: 'none', border: 'none', cursor: 'pointer' }}>Refresh</Typography>
          <Typography component="button" sx={{ fontWeight: 700, fontSize: 13, background: 'none', border: 'none', cursor: 'pointer' }}>Export ⌄</Typography>
          <Typography component="button" sx={{ fontWeight: 700, fontSize: 13, background: 'none', border: 'none', cursor: 'pointer' }}>Full screen</Typography>
        </Box>
      </Box>

      {report.powerBiEmbedUrl ? (
        <Box
          component="iframe"
          title="Power BI report"
          src={report.powerBiEmbedUrl}
          sx={{ width: '100%', height: 720, border: 'none', display: 'block' }}
          allowFullScreen
        />
      ) : (
        <IllustrativeReport />
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 1.5, bgcolor: '#EDF1F4' }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ minHeight: 44, '& .MuiTab-root': { minHeight: 44 } }}>
          <Tab label="Overview" />
          <Tab label="Defect analysis" />
          <Tab label="Inspector activity" />
        </Tabs>
        <Typography variant="body2" color="text.secondary" sx={{ pr: 2 }}>Page 1 of 3</Typography>
      </Box>
    </Box>
  );
}

export default function ReportsPage() {
  return (
    <Box sx={{ px: 5, py: 4, maxWidth: 1360 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">Transmission assets&nbsp;&nbsp;/&nbsp;&nbsp;Reports</Typography>
        <Typography sx={{ fontSize: 11, letterSpacing: '0.14em', color: brand.stone }}>WIREFRAME · EXAMPLE DATA</Typography>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 2 }}>
        <Box>
          <Typography variant="h1" sx={{ fontSize: '2rem' }}>Inspection reports</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Monitor defect trends, review progress, and inspection outcomes.
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">Last refreshed {report.lastRefreshed}</Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mt: 3, bgcolor: '#fff', border: `1px solid ${tint.mid}`, borderRadius: 2, p: 2 }}>
        {[
          ['Date range', ['Last 30 days', 'Last 7 days', 'Last 90 days']],
          ['Region', ['All regions', 'Fraser Valley', 'Vancouver Island', 'Northern Interior']],
          ['Circuit', ['All circuits', '5L41', '2L29', '5L12']],
          ['Decision', ['All decisions', 'Approved', 'Disapproved', 'Awaiting review']],
        ].map(([label, opts]) => (
          <Box key={label} sx={{ flex: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>{label}</Typography>
            <Select size="small" fullWidth defaultValue={opts[0]}>
              {opts.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
            </Select>
          </Box>
        ))}
        <Box sx={{ display: 'flex', alignItems: 'flex-end' }}>
          <Button sx={{ fontWeight: 700 }}>Reset</Button>
        </Box>
      </Box>

      <PowerBiEmbed />

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Power BI embed boundary shown above. Charts and figures are sample content.
      </Typography>
    </Box>
  );
}

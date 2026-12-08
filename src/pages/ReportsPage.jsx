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
import { accent, tint, wash } from '../colors';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import Surface from '../components/Surface';
import report from '../data/report.json';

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
          <Typography variant="h2" component="h2" sx={{ fontSize: '1.375rem', mb: 1.5 }}>Inspection performance</Typography>
          <Typography variant="body2" color="text.secondary">{report.period}</Typography>
        </Box>
        <Typography variant="overline" color="text.secondary">Illustrative report content</Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mt: 3, flexWrap: 'wrap' }}>
        <StatCard label="Total inspections" value={m.totalInspections} sub="Current reporting period" />
        <StatCard label="Awaiting review" value={m.awaitingReview} sub={`${m.awaitingHighPriority} high priority`} />
        <StatCard label="Review completion" value={`${m.reviewCompletion}%`} sub={m.reviewedCount} />
        <StatCard label="Approved findings" value={m.approvedFindings} sub={`${m.disapprovedInspections} inspections disapproved`} />
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap' }}>
        <Surface sx={{ flex: '1 1 320px', p: 2.5, boxShadow: 'none' }}>
          <Typography variant="h3" component="h3" sx={{ mb: 1 }}>Inspections by capture week</Typography>
          <Typography variant="body2" color="text.secondary">{m.totalInspections} records in the selected period</Typography>
          <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 200, mt: 3, px: 3 }}>
            {report.inspectionsByWeek.map((w) => (
              <Box key={w.week} sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{w.count}</Typography>
                <Box sx={{ width: '70%', height: `${(w.count / maxWeek) * 80}%`, bgcolor: accent.sky, borderRadius: '4px 4px 0 0', mt: 0.5 }} />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{w.week}</Typography>
              </Box>
            ))}
          </Box>
        </Surface>

        <Surface sx={{ flex: '1 1 320px', p: 2.5, boxShadow: 'none' }}>
          <Typography variant="h3" component="h3" sx={{ mb: 1 }}>AI defects by type</Typography>
          <Typography variant="body2" color="text.secondary">{report.defectsTotal} detections · before inspector validation</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 4 }}>
            {report.defectsByType.map((d) => (
              <Box key={d.type} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body2" sx={{ width: 130 }}>{d.type}</Typography>
                <Box sx={{ flex: 1, bgcolor: tint.light, borderRadius: 1, height: 22 }}>
                  <Box sx={{ width: `${(d.count / maxDefect) * 100}%`, bgcolor: accent.sky, height: '100%', borderRadius: 1 }} />
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700, width: 30, textAlign: 'right' }}>{d.count}</Typography>
              </Box>
            ))}
          </Box>
        </Surface>
      </Box>

      <Surface sx={{ p: 2.5, mt: 2, boxShadow: 'none' }}>
        <Typography variant="h3" component="h3" sx={{ mb: 2 }}>Regional review summary</Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              {['Region', 'Inspections', 'Awaiting review', 'Approved', 'Disapproved'].map((h, i) => (
                <TableCell key={h} align={i === 0 ? 'left' : 'right'} >{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {report.regionalSummary.map((r) => (
              <TableRow key={r.region}>
                <TableCell sx={{ fontWeight: 700 }}>{r.region}</TableCell>
                <TableCell align="right">{r.inspections}</TableCell>
                <TableCell align="right">{r.awaiting}</TableCell>
                <TableCell align="right">{r.approved}</TableCell>
                <TableCell align="right">{r.disapproved}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Surface>
    </Box>
  );
}

function PowerBiEmbed() {
  const [tab, setTab] = useState(0);
  return (
    <Surface sx={{ overflow: 'hidden', mt: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 3, py: 1.5, borderBottom: `1px solid ${tint.mid}`, bgcolor: wash.spruce }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <BarChartIcon fontSize="small" sx={{ color: accent.cyan }} />
          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
            Power BI &nbsp;/&nbsp; {report.reportTitle}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {['Refresh', 'Export ⌄', 'Full screen'].map((t) => (
            <Button key={t} size="small" sx={{ color: accent.cyan }}>{t}</Button>
          ))}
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

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 1.5, bgcolor: wash.spruce, borderTop: `1px solid ${tint.mid}` }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ minHeight: 44, '& .MuiTab-root': { minHeight: 44 } }}>
          <Tab label="Overview" />
          <Tab label="Defect analysis" />
          <Tab label="Inspector activity" />
        </Tabs>
        <Typography variant="body2" color="text.secondary" sx={{ pr: 2 }}>Page 1 of 3</Typography>
      </Box>
    </Surface>
  );
}

export default function ReportsPage() {
  return (
    <Box sx={{ px: 5, py: 4, maxWidth: 1360 }}>
      <PageHeader
        trail={<>Transmission assets&nbsp;&nbsp;/&nbsp;&nbsp;Reports</>}
        title="Inspection reports"
        subtitle="Monitor defect trends, review progress, and inspection outcomes."
        action={<Typography variant="body2" color="text.secondary">Last refreshed {report.lastRefreshed}</Typography>}
      />

      <Surface sx={{ display: 'flex', gap: 2, p: 2, flexWrap: 'wrap' }}>
        {[
          ['Date range', ['Last 30 days', 'Last 7 days', 'Last 90 days']],
          ['Region', ['All regions', 'Fraser Valley', 'Vancouver Island', 'Northern Interior']],
          ['Circuit', ['All circuits', '5L41', '2L29', '5L12']],
          ['Decision', ['All decisions', 'Approved', 'Disapproved', 'Awaiting review']],
        ].map(([label, opts]) => (
          <Box key={label} sx={{ flex: '1 1 160px' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>{label}</Typography>
            <Select size="small" fullWidth defaultValue={opts[0]} inputProps={{ 'aria-label': label }}>
              {opts.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
            </Select>
          </Box>
        ))}
        <Box sx={{ display: 'flex', alignItems: 'flex-end' }}>
          <Button>Reset</Button>
        </Box>
      </Surface>

      <PowerBiEmbed />

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Power BI embed boundary shown above. Charts and figures are sample content.
      </Typography>
    </Box>
  );
}

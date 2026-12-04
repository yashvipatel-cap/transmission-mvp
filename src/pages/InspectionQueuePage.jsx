import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import InspectionQueueList from '../components/InspectionQueueList';
import queueData from '../data/inspections.json';

const { stats } = queueData;

export default function InspectionQueuePage() {
  return (
    <Box sx={{ px: 5, py: 4, maxWidth: 1400 }}>
      <PageHeader
        trail={<>Transmission assets&nbsp;&nbsp;/&nbsp;&nbsp;Inspections</>}
        title="Inspection queue"
        subtitle="Review AI-detected defects across your transmission assets."
        action={
          <Select size="small" value="me" sx={{ minWidth: 160 }} inputProps={{ 'aria-label': 'Assignee' }}>
            <MenuItem value="me">Assigned to me</MenuItem>
            <MenuItem value="all">All inspectors</MenuItem>
          </Select>
        }
      />

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <StatCard label="Awaiting review" value={stats.awaitingReview} sub="AI findings ready for inspection" />
        <StatCard label="High-priority records" value={String(stats.highPriority).padStart(2, '0')} sub="CAV D–E · review these first" />
        <StatCard label="Reviewed today" value={stats.reviewedToday} sub={`${stats.approvedToday} approved · ${stats.disapprovedToday} disapproved`} />
        <StatCard label="Total records" value={stats.totalRecords} sub="Current survey batch" />
      </Box>

      <InspectionQueueList />
    </Box>
  );
}

import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

export default function DetectionTable({ detections, selectedId, onSelect }) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>#</TableCell>
            <TableCell>Defect</TableCell>
            <TableCell>AI confidence</TableCell>
            <TableCell>Priority</TableCell>
            <TableCell>Structure</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {detections.map((d) => (
            <TableRow key={d.id} hover selected={d.id === selectedId} onClick={() => onSelect(d.id)} sx={{ cursor: 'pointer', '&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'rgba(154,219,232,0.35)' } }}>
              <TableCell>{d.id}</TableCell>
              <TableCell>{d.defect}</TableCell>
              <TableCell>{d.confidence}%</TableCell>
              <TableCell>{d.priority}</TableCell>
              <TableCell>{d.structure}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

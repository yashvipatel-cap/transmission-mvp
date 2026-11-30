import { useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Breadcrumb from '../../components/Breadcrumb';
import DefectMapPanel from '../../components/DefectMapPanel';
import data from '../../data/inspection.json';

export default function InspectionReviewPage() {
  const { inspection, detections } = data;
  const [selectedId, setSelectedId] = useState(null);

  return (
    <Container maxWidth={false} sx={{ maxWidth: 1128, py: 4 }}>
      <Typography variant="h1" sx={{ mb: 1 }}>Image location</Typography>
      <Breadcrumb inspection={inspection} />
      <Divider sx={{ my: 3 }} />
      <DefectMapPanel inspection={inspection} detections={detections} selectedId={selectedId} onSelect={setSelectedId} />
      <Divider sx={{ my: 3 }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: 12 }}>
          {inspection.image} · {inspection.model} · Example data
        </Typography>
      </Box>
    </Container>
  );
}

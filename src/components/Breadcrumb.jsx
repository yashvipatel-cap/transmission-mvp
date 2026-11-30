import Typography from '@mui/material/Typography';

export default function Breadcrumb({ inspection }) {
  const { id, circuit, structure, region } = inspection;
  return (
    <Typography variant="body2" color="text.secondary">
      {[id, circuit, `Structure ${structure}`, region].join(' / ')}
    </Typography>
  );
}

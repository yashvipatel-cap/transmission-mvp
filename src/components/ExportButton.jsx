import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';

// Placeholder export action. Disabled; the tooltip explains the planned behavior.
// The span wrapper is required so the tooltip can receive pointer events on a disabled button.
export default function ExportButton({ label = 'Export', tooltip, sx }) {
  return (
    <Tooltip arrow enterTouchDelay={0} title={tooltip} slotProps={{ tooltip: { sx: { maxWidth: 320 } } }}>
      <span style={{ display: 'inline-flex', ...sx }}>
        <Button variant="outlined" size="small" disabled startIcon={<FileDownloadOutlinedIcon />}>
          {label}
        </Button>
      </span>
    </Tooltip>
  );
}

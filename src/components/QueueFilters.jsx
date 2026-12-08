import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import { queueData } from '../data/insulator-data';

// Shared filter state for the landing page map, structure list and inspection queue table.
export function useQueueFilters() {
  const [search, setSearch] = useState('');
  const [circuit, setCircuit] = useState('All');
  const [source, setSource] = useState('All');

  const circuits = useMemo(() => [...new Set(queueData.records.map((r) => r.circuit))], []);
  const sources = useMemo(() => [...new Set(queueData.records.map((r) => r.source))], []);

  const matches = (r) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q || r.id.toLowerCase().includes(q) || r.structure.toLowerCase().includes(q) || r.circuit.toLowerCase().includes(q);
    return matchesSearch && (circuit === 'All' || r.circuit === circuit) && (source === 'All' || r.source === source);
  };

  const filtered = useMemo(
    () => queueData.records.filter(matches),
    [search, circuit, source] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const reset = () => { setSearch(''); setCircuit('All'); setSource('All'); };

  return { search, setSearch, circuit, setCircuit, source, setSource, circuits, sources, filtered, reset };
}

// The filter bar. `leading` renders extra controls (e.g. the By asset / By photo toggle) before the search box.
export default function QueueFilters({ filters, onChange, leading, sx }) {
  const { search, setSearch, circuit, setCircuit, source, setSource, circuits, sources, reset } = filters;
  const wrap = (fn) => (e) => { fn(e.target.value); onChange?.(); };

  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', ...sx }} role="search" aria-label="Filter structures">
      {leading}
      <TextField
        size="small"
        placeholder="Search record, structure, or circuit…"
        value={search}
        onChange={wrap(setSearch)}
        slotProps={{ htmlInput: { 'aria-label': 'Search record, structure, or circuit' } }}
        sx={{ flex: '1.4 1 240px' }}
      />
      <Select size="small" value={circuit} onChange={wrap(setCircuit)} sx={{ flex: '1 1 150px' }} inputProps={{ 'aria-label': 'Circuit' }}>
        <MenuItem value="All">Circuit: All</MenuItem>
        {circuits.map((c) => <MenuItem key={c} value={c}>{`Circuit: ${c}`}</MenuItem>)}
      </Select>
      <Select size="small" value={source} onChange={wrap(setSource)} sx={{ flex: '1 1 150px' }} inputProps={{ 'aria-label': 'Source' }}>
        <MenuItem value="All">Source: All</MenuItem>
        {sources.map((s) => <MenuItem key={s} value={s}>{`Source: ${s}`}</MenuItem>)}
      </Select>
      <Select size="small" value="30" sx={{ flex: '1 1 150px' }} inputProps={{ 'aria-label': 'Captured' }}>
        <MenuItem value="30">Captured: Last 30 days</MenuItem>
        <MenuItem value="7">Captured: Last 7 days</MenuItem>
      </Select>
      <Button variant="outlined" onClick={() => { reset(); onChange?.(); }}>Reset filters</Button>
    </Box>
  );
}

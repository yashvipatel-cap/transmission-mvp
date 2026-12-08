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
  const [cav, setCav] = useState('All');
  const [risk, setRisk] = useState('All');
  const [status, setStatus] = useState('All');

  const circuits = useMemo(() => [...new Set(queueData.records.map((r) => r.circuit))], []);
  const sources = useMemo(() => [...new Set(queueData.records.map((r) => r.source))], []);
  const statuses = useMemo(() => [...new Set(queueData.records.map((r) => r.status))], []);

  const matches = (r) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q || r.id.toLowerCase().includes(q) || r.structure.toLowerCase().includes(q) || r.circuit.toLowerCase().includes(q);
    return (
      matchesSearch &&
      (circuit === 'All' || r.circuit === circuit) &&
      (source === 'All' || r.source === source) &&
      (cav === 'All' || r.worstCav === cav) &&
      (risk === 'All' || r.risk?.level === risk) &&
      (status === 'All' || r.status === status)
    );
  };

  const filtered = useMemo(
    () => queueData.records.filter(matches),
    [search, circuit, source, cav, risk, status] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const reset = () => { setSearch(''); setCircuit('All'); setSource('All'); setCav('All'); setRisk('All'); setStatus('All'); };

  return {
    search, setSearch, circuit, setCircuit, source, setSource,
    cav, setCav, risk, setRisk, status, setStatus,
    circuits, sources, statuses, filtered, reset,
  };
}

// The filter bar. `leading` renders extra controls (e.g. the By asset / By photo toggle) before the search box.
export default function QueueFilters({ filters, onChange, leading, sx }) {
  const { search, setSearch, circuit, setCircuit, source, setSource, cav, setCav, risk, setRisk, status, setStatus, circuits, sources, statuses, reset } = filters;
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
      <Select size="small" value={cav} onChange={wrap(setCav)} sx={{ flex: '1 1 130px' }} inputProps={{ 'aria-label': 'Worst CAV' }}>
        <MenuItem value="All">CAV: All</MenuItem>
        {['A', 'B', 'C', 'D', 'E'].map((c) => <MenuItem key={c} value={c}>{`CAV: ${c}`}</MenuItem>)}
      </Select>
      <Select size="small" value={risk} onChange={wrap(setRisk)} sx={{ flex: '1 1 150px' }} inputProps={{ 'aria-label': 'Risk level' }}>
        <MenuItem value="All">Risk: All</MenuItem>
        {['L1', 'L2', 'L3', 'L4', 'L5', 'L6'].map((l) => <MenuItem key={l} value={l}>{`Risk: ${l}`}</MenuItem>)}
      </Select>
      <Select size="small" value={status} onChange={wrap(setStatus)} sx={{ flex: '1 1 170px' }} inputProps={{ 'aria-label': 'Status' }}>
        <MenuItem value="All">Status: All</MenuItem>
        {statuses.map((s) => <MenuItem key={s} value={s}>{`Status: ${s}`}</MenuItem>)}
        {!statuses.includes('Reviewed') && <MenuItem value="Reviewed">Status: Reviewed</MenuItem>}
      </Select>
      <Select size="small" value="30" sx={{ flex: '1 1 150px' }} inputProps={{ 'aria-label': 'Captured' }}>
        <MenuItem value="30">Captured: Last 30 days</MenuItem>
        <MenuItem value="7">Captured: Last 7 days</MenuItem>
      </Select>
      <Button variant="outlined" onClick={() => { reset(); onChange?.(); }}>Reset filters</Button>
    </Box>
  );
}

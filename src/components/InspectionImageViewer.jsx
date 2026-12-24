import { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { accent, bg, border, telemetryFont } from '../colors';

const photoCtx = require.context('../assets/photos', false, /\.jpg$/);
const photoUrl = (file) => photoCtx(`./${file}`);

const shades = [accent.cyan, accent.sky, '#F59E0B', accent.emerald, '#FBBF24', '#A78BFA'];

// Transform model: the image is rendered inside a layer scaled from its
// "fit" size. scale 1 = fit. tx/ty are in px.
export default function InspectionImageViewer({ image, detections, selectedId, onSelect, drawMode, addedBoxes = [], onDrawBox }) {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const [draft, setDraft] = useState(null); // in-progress drawn box, container px
  const drag = useRef(null);
  const drawing = useRef(null);

  const IMG_W = image.width;
  const IMG_H = image.height;
  const src = photoUrl(image.file);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const fitScale = Math.min(size.w / IMG_W, size.h / IMG_H) || 1;

  const clamp = useCallback(
    (s, tx, ty) => {
      const w = IMG_W * fitScale * s;
      const h = IMG_H * fitScale * s;
      const cx = w <= size.w ? (size.w - w) / 2 : Math.min(0, Math.max(size.w - w, tx));
      const cy = h <= size.h ? (size.h - h) / 2 : Math.min(0, Math.max(size.h - h, ty));
      return { scale: s, tx: cx, ty: cy };
    },
    [fitScale, size, IMG_W, IMG_H]
  );

  const zoomAtCenter = useCallback(
    (next) => {
      setView((v) => {
        const s = Math.min(8, Math.max(1, next));
        const cx = size.w / 2;
        const cy = size.h / 2;
        const tx = cx - ((cx - v.tx) / v.scale) * s;
        const ty = cy - ((cy - v.ty) / v.scale) * s;
        return clamp(s, tx, ty);
      });
    },
    [size, clamp]
  );

  const zoomToDetection = useCallback(
    (det) => {
      const s = 3.2;
      const cx = det.points.reduce((a, p) => a + p[0], 0) / det.points.length;
      const cy = det.points.reduce((a, p) => a + p[1], 0) / det.points.length;
      const bx = cx * fitScale * s;
      const by = cy * fitScale * s;
      setView(clamp(s, size.w / 2 - bx, size.h / 2 - by));
    },
    [fitScale, size, clamp]
  );

  const fit = useCallback(() => setView(clamp(1, 0, 0)), [clamp]);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  }, []);

  // Re-clamp on resize or image change
  useEffect(() => { setView(clamp(1, 0, 0)); }, [image.file, size.w, size.h]); // eslint-disable-line react-hooks/exhaustive-deps

  // Focus the image when a detection is selected from the findings panel
  useEffect(() => {
    if (!selectedId || !size.w) return;
    const det = detections.find((f) => f.id === selectedId);
    if (det) zoomToDetection(det);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const relPos = (e) => {
    const r = containerRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onMouseDown = (e) => {
    if (drawMode) {
      const p = relPos(e);
      drawing.current = p;
      setDraft({ x1: p.x, y1: p.y, x2: p.x, y2: p.y });
      return;
    }
    if (view.scale <= 1) return;
    drag.current = { x: e.clientX - view.tx, y: e.clientY - view.ty };
  };
  const onMouseMove = (e) => {
    if (drawing.current) {
      const p = relPos(e);
      setDraft((d) => ({ ...d, x2: p.x, y2: p.y }));
      return;
    }
    if (!drag.current) return;
    // Read the drag origin now: the updater below can run after mouse-up has cleared drag.current.
    const nx = e.clientX - drag.current.x;
    const ny = e.clientY - drag.current.y;
    setView((v) => clamp(v.scale, nx, ny));
  };
  const endDrag = () => {
    if (drawing.current && draft) {
      const k = fitScale * view.scale;
      const rect = {
        x1: Math.max(0, (Math.min(draft.x1, draft.x2) - view.tx) / k),
        y1: Math.max(0, (Math.min(draft.y1, draft.y2) - view.ty) / k),
        x2: Math.min(IMG_W, (Math.max(draft.x1, draft.x2) - view.tx) / k),
        y2: Math.min(IMG_H, (Math.max(draft.y1, draft.y2) - view.ty) / k),
      };
      if (rect.x2 - rect.x1 > 20 && rect.y2 - rect.y1 > 20) onDrawBox?.(rect);
      setDraft(null);
      drawing.current = null;
      return;
    }
    drawing.current = null;
    drag.current = null;
  };
  // Wheel zoom around the cursor. Attached natively (non-passive) so preventDefault stops the page scrolling.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const handler = (e) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const factor = Math.exp(-e.deltaY * 0.0015);
      setView((v) => {
        const s = Math.min(8, Math.max(1, v.scale * factor));
        const tx = px - ((px - v.tx) / v.scale) * s;
        const ty = py - ((py - v.ty) / v.scale) * s;
        return clamp(s, tx, ty);
      });
    };
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
  }, [clamp]);

  // First click on a box focuses and zooms to it. Clicking the already-selected box again toggles it
  // between visible and hidden, so the inspector can see the component underneath.
  const [hidden, setHidden] = useState(() => new Set());
  const toggleHidden = (id) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const handleSelect = (det) => {
    if (det.id === selectedId) {
      toggleHidden(det.id);
      return;
    }
    setHidden((prev) => {
      if (!prev.has(det.id)) return prev;
      const next = new Set(prev);
      next.delete(det.id);
      return next;
    });
    onSelect(det.id);
    zoomToDetection(det);
  };
  const handleSelectAdded = (id) => {
    if (id === selectedId) toggleHidden(id);
    else {
      setHidden((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      onSelect(id);
    }
  };

  const pct = Math.round(view.scale * 100);

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
        <Button size="small" variant="outlined" onClick={() => zoomAtCenter(view.scale - 0.25)} disabled={view.scale <= 1} sx={{ minWidth: 40 }}>
          <RemoveIcon fontSize="small" />
        </Button>
        <Button size="small" variant="outlined" sx={{ minWidth: 64, fontFamily: telemetryFont }} onClick={fit}>{pct}%</Button>
        <Button size="small" variant="outlined" onClick={() => zoomAtCenter(view.scale + 0.25)} sx={{ minWidth: 40 }}>
          <AddIcon fontSize="small" />
        </Button>
        <Button size="small" variant="outlined" onClick={fit}>Fit image</Button>
        <Button size="small" variant="outlined" onClick={toggleFullscreen}>Full screen</Button>
      </Box>

      <Box
        ref={containerRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        sx={{
          bgcolor: bg.stage,
          border: `1px solid ${border.default}`,
          borderRadius: 1.5,
          mt: 2,
          height: 440,
          position: 'relative',
          overflow: 'hidden',
          cursor: drawMode ? 'crosshair' : view.scale > 1 ? 'grab' : 'default',
          userSelect: 'none',
          '&:fullscreen': { height: '100%' },
        }}
      >
        {/* technical corner brackets */}
        {[[0, 0], ['auto', 0], [0, 'auto'], ['auto', 'auto']].map(([l, r], i) => (
          <Box
            key={i}
            aria-hidden="true"
            sx={{
              position: 'absolute', width: 22, height: 22, zIndex: 3, pointerEvents: 'none',
              top: i < 2 ? 8 : 'auto', bottom: i < 2 ? 'auto' : 8, left: i % 2 === 0 ? 8 : 'auto', right: i % 2 === 0 ? 'auto' : 8,
              borderTop: i < 2 ? `2px solid ${accent.sky}66` : 'none',
              borderBottom: i < 2 ? 'none' : `2px solid ${accent.sky}66`,
              borderLeft: i % 2 === 0 ? `2px solid ${accent.sky}66` : 'none',
              borderRight: i % 2 === 0 ? 'none' : `2px solid ${accent.sky}66`,
            }}
          />
        ))}
        <Box
          sx={{
            position: 'absolute', left: 12, bottom: 10, zIndex: 3, pointerEvents: 'none',
            fontFamily: telemetryFont, fontSize: 11, letterSpacing: '0.04em', color: '#fff',
            bgcolor: 'rgba(6,9,16,0.7)', px: 1, py: 0.5, borderRadius: 0.75,
          }}
        >
          {IMG_W} × {IMG_H} px · {pct}%
        </Box>
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            top: 0,
            // Fixed fit-size box scaled by one transform, so size and position animate together (no jump).
            width: IMG_W * fitScale,
            height: IMG_H * fitScale,
            transformOrigin: '0 0',
            transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})`,
            transition: drag.current ? 'none' : 'transform .16s ease-out',
            willChange: 'transform',
          }}
        >
          <Box
            component="img"
            src={src}
            alt={image.file}
            draggable={false}
            sx={{ width: '100%', height: '100%', display: 'block' }}
          />
          <Box
            component="svg"
            viewBox={`0 0 ${IMG_W} ${IMG_H}`}
            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          >
            {detections.map((det, i) => {
              const c = shades[i % shades.length];
              const sel = det.id === selectedId;
              const stroke = sel ? accent.sky : c;
              const pts = det.points.map((p) => p.join(',')).join(' ');
              const cx = det.points.reduce((a, p) => a + p[0], 0) / det.points.length;
              const cy = det.points.reduce((a, p) => a + p[1], 0) / det.points.length;
              const isHidden = hidden.has(det.id);
              return (
                <g key={det.id} onClick={(e) => { e.stopPropagation(); if (!drawMode) handleSelect(det); }} style={{ cursor: drawMode ? 'crosshair' : 'pointer' }}>
                  {/* A hidden box keeps an invisible hit area so a click on the same spot brings it back. */}
                  <polygon
                    points={pts}
                    fill={isHidden ? 'transparent' : sel ? 'rgba(56,189,248,0.14)' : 'rgba(5,161,198,0.10)'}
                    stroke={isHidden ? 'none' : stroke}
                    strokeWidth={sel ? 10 : 6}
                    strokeLinejoin="round"
                  />
                  {!isHidden && (
                    <>
                      <circle cx={cx} cy={cy} r={34} fill={sel ? accent.sky : c} />
                      <text x={cx} y={cy + 12} textAnchor="middle" fill="#fff" fontSize={34} fontWeight={700} fontFamily="Arial">
                        {det.id}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
            {addedBoxes.map((b) => {
              const { x1, y1, x2, y2 } = b.rect;
              const cx = (x1 + x2) / 2;
              const cy = (y1 + y2) / 2;
              const sel = b.id === selectedId;
              const c = accent.emerald;
              const isHidden = hidden.has(b.id);
              return (
                <g key={b.id} onClick={(e) => { e.stopPropagation(); if (!drawMode) handleSelectAdded(b.id); }} style={{ cursor: 'pointer' }}>
                  <polygon
                    points={`${x1},${y1} ${x2},${y1} ${x2},${y2} ${x1},${y2}`}
                    fill={isHidden ? 'transparent' : sel ? 'rgba(56,189,248,0.14)' : 'rgba(16,185,129,0.10)'}
                    stroke={isHidden ? 'none' : sel ? accent.sky : c}
                    strokeWidth={sel ? 9 : 6}
                    strokeDasharray="26 14"
                    strokeLinejoin="round"
                  />
                  {!isHidden && (
                    <>
                      <circle cx={cx} cy={cy} r={40} fill={sel ? accent.sky : c} />
                      <text x={cx} y={cy + 11} textAnchor="middle" fill="#fff" fontSize={30} fontWeight={700} fontFamily="Arial">
                        {b.shortId}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </Box>
        </Box>
        {drawMode && (
          <Box sx={{ position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)', bgcolor: 'rgba(0,0,0,0.65)', color: '#fff', px: 1.5, py: 0.5, borderRadius: 1, fontSize: 12, pointerEvents: 'none', zIndex: 2 }}>
            Drag on the image to box the missed component
          </Box>
        )}
        {draft && (
          <Box
            sx={{
              position: 'absolute',
              left: Math.min(draft.x1, draft.x2),
              top: Math.min(draft.y1, draft.y2),
              width: Math.abs(draft.x2 - draft.x1),
              height: Math.abs(draft.y2 - draft.y1),
              border: `2px dashed ${accent.emerald}`,
              bgcolor: 'rgba(16,185,129,0.12)',
              pointerEvents: 'none',
              zIndex: 2,
            }}
          />
        )}
      </Box>
    </>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { brand } from '../colors';
import poleImage from '../assets/inspection-image.jpg';

const IMG_W = 716;
const IMG_H = 1500;
const shades = [brand.spruce, brand.sea, brand.arbutus, brand.hemlock];

// Transform model: the image is rendered inside a layer scaled from its
// "fit" size. scale is relative to fit (scale 1 = fit). tx/ty are in px.
export default function InspectionImageViewer({ findings, selectedId, onSelect }) {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const drag = useRef(null);

  // Track container size for fit calculations
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const fitScale = Math.min(size.w / IMG_W, size.h / IMG_H) || 1;
  const dispW = IMG_W * fitScale * view.scale;
  const dispH = IMG_H * fitScale * view.scale;

  const clamp = useCallback(
    (s, tx, ty) => {
      const w = IMG_W * fitScale * s;
      const h = IMG_H * fitScale * s;
      const cx = w <= size.w ? (size.w - w) / 2 : Math.min(0, Math.max(size.w - w, tx));
      const cy = h <= size.h ? (size.h - h) / 2 : Math.min(0, Math.max(size.h - h, ty));
      return { scale: s, tx: cx, ty: cy };
    },
    [fitScale, size]
  );

  const zoomAtCenter = useCallback(
    (next) => {
      setView((v) => {
        const s = Math.min(8, Math.max(1, next));
        // Zoom around the container centre
        const cx = size.w / 2;
        const cy = size.h / 2;
        const tx = cx - ((cx - v.tx) / v.scale) * s;
        const ty = cy - ((cy - v.ty) / v.scale) * s;
        return clamp(s, tx, ty);
      });
    },
    [size, clamp]
  );

  const zoomToBox = useCallback(
    (bbox) => {
      const s = 3.2;
      const bx = ((bbox.x + bbox.width / 2) / 100) * IMG_W * fitScale * s;
      const by = ((bbox.y + bbox.height / 2) / 100) * IMG_H * fitScale * s;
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

  // Re-fit on container resize
  useEffect(() => { if (size.w) setView((v) => clamp(v.scale, v.tx, v.ty)); }, [size, clamp]);

  const onMouseDown = (e) => {
    if (view.scale <= 1) return;
    drag.current = { x: e.clientX - view.tx, y: e.clientY - view.ty };
  };
  const onMouseMove = (e) => {
    if (!drag.current) return;
    setView((v) => clamp(v.scale, e.clientX - drag.current.x, e.clientY - drag.current.y));
  };
  const endDrag = () => { drag.current = null; };

  const onWheel = (e) => {
    e.preventDefault();
    zoomAtCenter(view.scale * (e.deltaY < 0 ? 1.15 : 0.87));
  };

  const handleSelect = (d) => {
    onSelect(d.id);
    zoomToBox(d.bbox);
  };

  // Focus the image when a finding is selected from the findings panel
  useEffect(() => {
    if (!selectedId || !size.w) return;
    const d = findings.find((f) => f.id === selectedId);
    if (d) zoomToBox(d.bbox);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const pct = Math.round(view.scale * 100);

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
        <Button size="small" variant="outlined" onClick={() => zoomAtCenter(view.scale - 0.25)} disabled={view.scale <= 1} sx={{ minWidth: 40 }}>
          <RemoveIcon fontSize="small" />
        </Button>
        <Button size="small" variant="outlined" sx={{ minWidth: 64 }} onClick={fit}>{pct}%</Button>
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
        onWheel={onWheel}
        sx={{
          bgcolor: '#1A1817',
          borderRadius: 1.5,
          mt: 2,
          height: 440,
          position: 'relative',
          overflow: 'hidden',
          cursor: view.scale > 1 ? 'grab' : 'default',
          userSelect: 'none',
          '&:fullscreen': { height: '100%' },
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: dispW,
            height: dispH,
            transform: `translate(${view.tx}px, ${view.ty}px)`,
            transition: drag.current ? 'none' : 'transform .25s ease',
          }}
        >
          <Box
            component="img"
            src={poleImage}
            alt={`Inspection ${IMG_W}x${IMG_H}`}
            draggable={false}
            sx={{ width: '100%', height: '100%', display: 'block', objectFit: 'fill' }}
          />
          {findings.map((d, i) => {
            const c = shades[i % shades.length];
            const sel = d.id === selectedId;
            return (
              <Box
                key={d.id}
                onClick={(e) => { e.stopPropagation(); handleSelect(d); }}
                sx={{
                  position: 'absolute',
                  left: `${d.bbox.x}%`,
                  top: `${d.bbox.y}%`,
                  width: `${d.bbox.width}%`,
                  height: `${d.bbox.height}%`,
                  border: `${sel ? 3 : 2}px solid ${sel ? brand.arbutus : c}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'rgba(5,161,198,0.08)' },
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: `calc(-1 * clamp(14px, ${26 / view.scale}px, 26px))`,
                    left: -3,
                    minWidth: 26,
                    px: 0.5,
                    height: `clamp(14px, ${22 / view.scale}px, 22px)`,
                    fontSize: `clamp(9px, ${13 / view.scale}px, 13px)`,
                    lineHeight: `clamp(14px, ${22 / view.scale}px, 22px)`,
                    fontWeight: 700,
                    textAlign: 'center',
                    color: '#fff',
                    bgcolor: sel ? brand.arbutus : c,
                    borderRadius: '4px',
                  }}
                >
                  {d.id}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
    </>
  );
}

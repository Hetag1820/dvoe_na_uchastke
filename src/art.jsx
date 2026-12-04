import React from 'react';

// Small seeded random so the art is identical on every load
function rng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function pinePath(seed, count, minH, maxH, width = 1600, base = 400) {
  const r = rng(seed);
  const step = width / count;
  let d = '';
  for (let i = 0; i <= count; i++) {
    const x = i * step + (r() - 0.5) * step * 0.7;
    const h = minH + r() * (maxH - minH);
    const w = h * 0.4;
    const left = [];
    const right = [];
    for (let t = 0; t < 3; t++) {
      const yb = base - h * (0.12 + t * 0.27);
      const hw = (w / 2) * (1 - t * 0.27);
      left.push([x - hw, yb], [x - hw * 0.35, yb - h * 0.07]);
      right.unshift([x + hw * 0.35, yb - h * 0.07], [x + hw, yb]);
    }
    const hw0 = w / 2;
    const pts = [...left, [x, base - h], ...right, [x + hw0, base + 80], [x - hw0, base + 80]];
    d += 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
  }
  return d;
}

const layers = [
  { cls: 'far', seed: 11, count: 44, min: 110, max: 210 },
  { cls: 'mid', seed: 29, count: 28, min: 190, max: 300 },
  { cls: 'near', seed: 47, count: 17, min: 270, max: 390 },
];

// Fixed background: sits behind the page and moves slower than the content
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="glow" />
      {layers.map((l) => (
        <svg
          key={l.cls}
          className={'ridge ' + l.cls}
          viewBox="0 0 1600 400"
          preserveAspectRatio="xMidYMax slice"
        >
          <path d={pinePath(l.seed, l.count, l.min, l.max)} />
        </svg>
      ))}
      <div className="grain" />
    </div>
  );
}

// Tree growth rings, drawn once on load
export function Rings() {
  const rings = [];
  const n = 15;
  for (let i = 0; i < n; i++) {
    const r = rng(100 + i * 7);
    const radius = 26 + i * 18.5;
    const phase = r() * 6.28;
    const amp = 2 + i * 0.5;
    const pts = [];
    for (let a = 0; a <= 72; a++) {
      const t = (a / 72) * Math.PI * 2;
      const wob = Math.sin(t * 2 + phase) * amp + Math.sin(t * 5 + phase * 2) * amp * 0.35;
      pts.push(
        (300 + Math.cos(t) * (radius + wob)).toFixed(1) +
          ',' +
          (300 + Math.sin(t) * (radius + wob)).toFixed(1)
      );
    }
    rings.push(
      <polyline
        key={i}
        className={'ring' + (i % 5 === 2 ? ' warm' : '')}
        points={pts.join(' ')}
        pathLength="1"
        style={{ animationDelay: 0.15 + i * 0.13 + 's' }}
      />
    );
  }
  return (
    <svg className="rings" viewBox="0 0 600 600" aria-hidden="true">
      {rings}
      <line className="ring crack" x1="300" y1="300" x2="560" y2="262" pathLength="1" style={{ animationDelay: '2.2s' }} />
    </svg>
  );
}
